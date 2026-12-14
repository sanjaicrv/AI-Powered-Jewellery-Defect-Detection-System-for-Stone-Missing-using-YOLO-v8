"""Run via start-local.ps1 -TestRun against isolated MySQL data only."""
import os
import json
import time
import secrets
from pathlib import Path

import cv2
import httpx
import numpy as np
from websockets.sync.client import connect

assert os.environ["GG_DB_PORT"] == "33318"
origin = "http://127.0.0.1:8090"


def client():
    return httpx.Client(base_url=origin+"/api/", headers={"Origin": origin}, timeout=60)


def ok(response):
    response.raise_for_status()
    return response.json() if response.content else None


a, b, admin = client(), client(), client()
assert a.get(origin + "/test-mode").text == "isolated"
for path in ("/get-started","/login/admin","/login/inspector","/register"):
    response = a.get(origin + path)
    assert response.status_code == 200 and 'id="root"' in response.text
assert ok(a.get("access")) == {"registration": True}
assert a.get("inspections").status_code == 401
for endpoint in ("admin/system-logs", "admin/audit", "admin/users"):
    assert a.get(endpoint).status_code == 401
assert a.get(origin + "/v3/api-docs").status_code == 200
pw = secrets.token_hex(12)
for c, name in [(a, "first"), (b, "other")]:
    u = ok(c.post("register", json=dict(email=name+"@example.test", name=name, password=pw, role="ADMIN")))
    assert u["role"] == "INSPECTOR"
    for endpoint in ("admin/system-logs", "admin/audit", "admin/users"):
        assert c.get(endpoint).status_code == 403
    assert c.post("admin/users", json=dict(name="Denied",email="denied@example.test",password=pw)).status_code == 403
    assert c.put("admin/users/"+str(u["id"]), json={"name":"Denied","active":False}).status_code == 403
    assert c.put("admin/settings", json={}).status_code == 403
denied = client()
assert denied.post("login/admin",json=dict(email="first@example.test",password=pw,role="ADMIN")).status_code==403
assert not denied.cookies and denied.get("admin/users").status_code==401
ok(admin.post("login/admin", json=dict(email=os.environ["GG_ADMIN_EMAIL"], password=os.environ["GG_ADMIN_PASSWORD"])))
assert ok(admin.get("me"))["role"]=="ADMIN"
assert len(ok(admin.get("admin/users"))) == 3
assert ok(a.get("health"))["status"] == "ONLINE"
print("Auth, account roles, Swagger, engine OK", flush=True)
assert ok(a.get("settings"))["confidence"] == .5
for invalid in (0,101,1.5):
    for mode in ("video","image"):
        assert a.post(f"{mode}?threshold={invalid}", files={"file":("invalid",b"x")}).status_code == 400
for path in sorted(Path("test/images").glob("*.jpg"))[:30]:
    body = path.read_bytes()
    response = ok(a.post("image?threshold=25", files={"file": ("test.jpg",body)}))
    if response["inspection"]["count"]:
        break
row = response["inspection"]
assert row["count"] > 0
iid = str(row["id"])
detail = ok(a.get("inspections/"+iid))
assert len(detail["files"]) == 2
assert len(detail["detections"]) == row["count"]
assert row["confidence"] == .25
retry = "image/"+iid+"/rerun?threshold="
assert b.post(retry+"1").status_code==404
counts=[]
for percent in (1,50,89,90,100,25):
    rerun = ok(a.post(retry+str(percent)))
    check = ok(a.get("inspections/"+str(rerun["inspection"]["id"])))
    assert check["inspection"]["confidence"]==percent/100
    assert check["inspection"]["count"]==len(check["detections"])==len(rerun["frame"]["boxes"])
    assert all(d["score"]>=d["threshold"]==percent/100 for d in check["detections"])
    assert rerun["frame"]["annotated"] and len(check["files"])==(2 if check["detections"] else 0)
    counts.append(len(check["detections"]))
assert counts[-1]==row["count"] and counts[0]>counts[-2]
print("Image thresholds 1/50/89/90/100/25, saved counts", counts,flush=True)
assert b.get("inspections/"+iid).status_code == 404
assert b.post("inspections/"+iid+"/report").status_code == 404
assert a.put("admin/verify/"+iid).status_code == 403
assert a.delete("admin/inspections/"+iid).status_code == 403
for item in detail["files"]:
    url = "files/"+str(item["id"])
    assert b.get(url).status_code == 404
    evidence = a.get(url).raise_for_status().content
    assert evidence and evidence == admin.get(url).raise_for_status().content
assert ok(admin.put("admin/verify/"+iid))["verified"]
pdf = ok(a.post("inspections/"+iid+"/report"))
assert a.get("files/"+str(pdf["id"])).content.startswith(b"%PDF")
assert b.get("files/"+str(pdf["id"])).status_code == 404
clean = cv2.imencode(".jpg", np.zeros((640,640,3),np.uint8))[1].tobytes()
empty = ok(a.post("image",files={"file":("clean.jpg",clean)}))["inspection"]
assert empty["count"] == 0 and empty["status"] == "COMPLETED"
assert a.post("image",files={"file":("bad.jpg",b"junk")}).status_code == 502
assert ok(a.get("inspections"))[0]["status"] == "FAILED"
print("Evidence, clean and failed images, ownership, review and PDF OK",flush=True)
video = Path(os.environ["GG_DATA"])/"fixture.mp4"
img = cv2.imread(str(path))
writer = cv2.VideoWriter(str(video),cv2.VideoWriter_fourcc(*"mp4v"),8,img.shape[1::-1])
for _ in range(16):
    writer.write(img)
writer.release()


def inspect_streams(actor):
    owner = ok(actor.get("me"))["id"]
    job = ok(actor.post("video?threshold=25",files={"file":("sample.mp4",video.read_bytes())}))
    assert job["inspectorId"] == owner
    for _ in range(120):
        result = ok(actor.get("inspections/"+str(job["id"])))
        if result["inspection"]["status"] != "RUNNING":
            break
        time.sleep(.3)
    assert result["inspection"]["status"] == "COMPLETED" and result["inspection"]["frames"] == 8, result["inspection"]
    assert len(result["files"]) == 2, len(result["files"])
    assert result["inspection"]["confidence"]==.25 and all(d["score"]>=d["threshold"]==.25 for d in result["detections"])
    with connect("ws://127.0.0.1:8090/api/live", origin=origin,
                 additional_headers={"Cookie":"guard="+actor.cookies["guard"]}, proxy=None) as ws:
        for n,percent in enumerate((25,100,89,90,25)):
            ws.send(bytes([3 if n==4 else 2,percent]) + body)
            live = json.loads(ws.recv(timeout=30))
            assert live["inspection"]["confidence"]==percent/100
            assert all(d["score"]>=percent/100 for d in live["frame"]["boxes"])
            if percent==100: assert not live["frame"]["boxes"]
        assert live["inspection"]["count"] == row["count"]
        assert live["inspection"]["inspectorId"] == owner
    for _ in range(50):
        live_detail = ok(actor.get("inspections/"+str(live["inspection"]["id"])))
        if live_detail["inspection"]["status"] != "RUNNING":
            break
        time.sleep(.1)
    assert live_detail["inspection"]["status"] == "COMPLETED"
    assert len(live_detail["files"]) == 4
    return {job["id"], live["inspection"]["id"]}


inspect_streams(a)
admin_row = ok(admin.post("image?threshold=25",files={"file":("test.jpg",body)}))["inspection"]
assert admin_row["inspectorId"] == ok(admin.get("me"))["id"] and admin_row["count"] == row["count"]
admin_path = "inspections/"+str(admin_row["id"])
assert len(ok(admin.get(admin_path))["files"]) == 2
admin_pdf = ok(admin.post(admin_path+"/report"))
assert admin.get("files/"+str(admin_pdf["id"])).content.startswith(b"%PDF")
assert a.get(admin_path).status_code == 404
assert a.get("files/"+str(admin_pdf["id"])).status_code == 404
admin_ids = inspect_streams(admin) | {admin_row["id"]}
own_ids = {r["id"] for r in ok(a.get("inspections"))}
assert own_ids.isdisjoint(admin_ids) and row["id"] in own_ids
assert {r["id"] for r in ok(admin.get("inspections"))} == own_ids | admin_ids
assert {r["id"] for r in ok(admin.get("records"))} == own_ids | admin_ids
assert ok(a.get("analytics"))["totalScans"] == len(own_ids)
assert ok(admin.get("analytics"))["totalScans"] == len(own_ids | admin_ids)
assert ok(b.get("analytics"))["totalScans"] == 0
assert not ok(b.get("inspections"))
assert not ok(b.get("records"))
summary=ok(a.get("records"))
assert {r["id"] for r in summary} == own_ids
assert any(str(r["id"])==iid and r["thumbnail"] and r["score"] and r["reports"] for r in summary)
events = ok(admin.get("admin/system-logs"))
assert all(set(event) == {"created","level","component","message"} for event in events)
assert any(event["message"] == "Inspection service started" for event in events)
assert any(event["message"] == "AI engine online" for event in events)
assert any("FAILED" in event["message"] and event["level"] == "WARN" for event in events)
assert any("COMPLETED" in event["message"] for event in events)
print("Both roles: MP4, live replay, manual capture, deduplication, reports, scoped history, dashboard and logs OK", flush=True)
settings=ok(admin.get("settings"))
ok(admin.put("admin/settings",json={**settings, "registration": False}))
assert ok(denied.get("access")) == {"registration":False}
assert denied.post("register",json=dict(name="Blocked",email="blocked@example.test",password=pw)).status_code==403
settings.update(confidence=.35,resolution=512)
assert ok(admin.put("admin/settings",json=settings))["resolution"]==512
assert ok(a.put("me",json={"name":"Updated"}))["name"]=="Updated"
assert ok(admin.post("admin/users",json=dict(name="New",email="new@example.test",password=pw)))["role"]=="INSPECTOR"
assert admin.delete("admin/inspections/"+iid).is_success
assert a.get("inspections/"+iid).status_code == 404
ok(admin.put("admin/users/"+str(u["id"]),json={"name":"Other","active":False}))
assert b.get("me").status_code == 401
assert ok(admin.get("admin/audit"))
old = a.cookies["guard"]
ok(a.post("logout"))
assert client().get("me",headers={"Cookie":"guard="+old}).status_code == 401
print("Live socket, capture, history, analytics, deletion, deactivation, audit and logout OK")

package ai.gems;

import java.util.*;
import java.util.concurrent.*;
import java.time.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

record View(Inspection inspection,List<Detection> detections,List<Evidence> files) {}
record Output(Inspection inspection, Frame frame) {}
class Session {
    final Inspection row;
    final Account user;
    final boolean auto;
    final Map<Box,Integer> tracks=new HashMap<>();
    Frame last;
    Session(Inspection row,Account user,boolean auto){this.row=row;this.user=user;this.auto=auto;}
    // Greedy one-to-one association with a short gap allowance for missed frames.
    List<Box> novel(List<Box> boxes){
        tracks.values().removeIf(n -> row.frames-n>8);
        var unmatched=new HashSet<>(tracks.keySet());
        var fresh=new ArrayList<Box>();
        for(Box box:boxes){
            Box match=unmatched.stream().filter(box::overlaps).findFirst().orElse(null);
            if(match==null) fresh.add(box);
            else {unmatched.remove(match);tracks.remove(match);}
            tracks.put(box,row.frames);
        }
        return fresh;
    }
}

@Service @RequiredArgsConstructor
class Recorder {
    final Inspections records;
    final Detections detections;
    final Storage storage;

    @Transactional
    public void append(Session session,Frame frame,byte[] input,boolean manual) {
        var row=session.row;
        row.frames++;
        row.ms+=frame.ms();
        row.model=frame.model();
        var novel=session.novel(frame.boxes());
        for(Box box:novel) {
            Detection d=new Detection();
            d.inspectionId=row.id;
            d.label=box.label();
            d.score=box.score();
            d.threshold=row.confidence;
            d.x1=box.x1(); d.y1=box.y1(); d.x2=box.x2(); d.y2=box.y2();
            d.frameNumber=row.frames;
            d.offsetMs="LIVE".equals(row.type)?Duration.between(row.created,Instant.now()).toMillis():frame.offsetMs();
            detections.save(d);
        }
        row.count+=novel.size();
        if(manual || (!novel.isEmpty() && (session.auto || !"LIVE".equals(row.type)))) {
            storage.save(row,manual?"MANUAL":"ORIGINAL",input!=null?input:frame.original());
            storage.save(row,"ANNOTATED",frame.annotated());
        }
        records.save(row);
        if(input!=null) session.last=frame;
    }
}

@Service @RequiredArgsConstructor @Slf4j
class Workflow {
    final Inspections records;
    final Accounts accounts;
    final Engine engine;
    final Recorder recorder;
    final Detections detections;
    final FilesRepo files;
    final SystemLog systemLog;
    final Semaphore videoSlots=new Semaphore(1);

    Session begin(Account user,String type,Integer threshold){
        if(threshold!=null && (threshold<1 || threshold>100))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        var settings=accounts.config.findById(1L).orElseThrow();
        var row=new Inspection();
        row.inspectorId=user.id;
        row.type=type;
        row.confidence=threshold==null?settings.confidence:threshold/100.0;
        row.resolution=settings.resolution;
        records.save(row);
        accounts.audit(user,"START "+type+" "+row.id);
        return new Session(row,user,settings.autoCapture);
    }

    void finish(Session session,boolean success){
        var row=records.findById(session.row.id).orElseThrow();
        if(!"RUNNING".equals(row.status)) return;
        row.status=success && row.frames>0?"COMPLETED":"FAILED";
        session.row.status=row.status;
        records.save(row);
        systemLog.finished(row);
        accounts.audit(session.user,row.status+" "+row.id);
    }

    Output process(Session session,byte[] bytes,boolean manual) {
        try {
            engine.predict(session.row,bytes,f -> recorder.append(session,f,
                "VIDEO".equals(session.row.type)?null:bytes,manual));
            if(session.row.frames==0) throw new IllegalArgumentException("Empty media");
            if(!"LIVE".equals(session.row.type)) finish(session,true);
            return new Output(session.row,session.last);
        } catch(Exception e){
            log.warn("Inspection {} failed",session.row.id,e);
            finish(session,false);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Inference failed");
        }
    }

    Inspection video(Account user,byte[] data,Integer threshold){
        if(!videoSlots.tryAcquire()) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        try {
            var session=begin(user,"VIDEO",threshold);
            Thread.startVirtualThread(()->{
                try{process(session,data,false);}
                catch(ResponseStatusException ignored){}
                finally{videoSlots.release();}
            });
            return session.row;
        } catch(RuntimeException ex){videoSlots.release();throw ex;}
    }

    Inspection owned(Account user,Long id){
        return records.findById(id).filter(r->user.admin() || user.id.equals(r.inspectorId)).orElseThrow();
    }
    List<Inspection> list(Account user){
        return user.admin()?records.findAllByOrderByIdDesc():records.findByInspectorIdOrderByIdDesc(user.id);
    }
    View detail(Account user,Long id){
        return new View(owned(user,id),detections.findByInspectionId(id),files.findByInspectionId(id));
    }
}

package ai.gems;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import lombok.RequiredArgsConstructor;

record SystemEntry(Instant created, String level, String component, String message) {}

/**
 * The dashboard gets structured events only. Detailed exceptions, file paths and
 * request data stay out of the API. Logback keeps the rotating diagnostic files.
 */
@Service
@Slf4j
class SystemLog {
    private static final int LIMIT = 200;
    private final ArrayDeque<SystemEntry> entries = new ArrayDeque<>();
    private Boolean engineOnline;

    private synchronized void record(boolean warning, String component, String message) {
        entries.addFirst(new SystemEntry(Instant.now(), warning ? "WARN" : "INFO", component, message));
        if (entries.size() > LIMIT) entries.removeLast();
        if (warning) log.warn("{} | {}", component, message);
        else log.info("{} | {}", component, message);
    }

    void ready(int interrupted) {
        record(false, "Application", "Inspection service started");
        if (interrupted > 0) {
            record(true, "Recovery", "Marked " + interrupted + " interrupted inspections as failed");
        }
    }

    synchronized void engine(boolean online) {
        if (Boolean.valueOf(online).equals(engineOnline)) return;
        engineOnline = online;
        record(!online, "Inference", online ? "AI engine online" : "AI engine unavailable");
    }

    void finished(Inspection row) {
        record("FAILED".equals(row.status), "Inspection",
            row.type + " #" + row.id + " " + row.status + " · " + row.frames + " frames");
    }

    synchronized List<SystemEntry> recent() {
        return List.copyOf(entries);
    }
}

@RestController
@RequiredArgsConstructor
class SystemLogController {
    private final SystemLog systemLog;

    @GetMapping("/api/admin/system-logs")
    List<SystemEntry> events() {
        return systemLog.recent();
    }
}

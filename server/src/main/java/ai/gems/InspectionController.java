package ai.gems;

import java.io.*;
import java.util.*;
import java.nio.file.Files;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.*;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@RestController @RequestMapping("/api") @RequiredArgsConstructor
class InspectionController {
    final Workflow flow;
    final Storage storage;
    private record Source(long owner, long expiry, byte[] bytes) {}
    private final LinkedHashMap<Long,Source> sources=new LinkedHashMap<>();

    @org.springframework.scheduling.annotation.Scheduled(fixedDelay=60000)
    synchronized void expireSources(){
        sources.values().removeIf(s -> s.expiry() <= System.currentTimeMillis());
    }

    private Output analyze(Account user,byte[] data,boolean manual,Integer threshold){
        var output=flow.process(flow.begin(user,"IMAGE",threshold),data,manual);
        synchronized(this){
            expireSources();
            while(sources.size()>=8) sources.pollFirstEntry();
            sources.put(output.inspection().id,new Source(user.id,System.currentTimeMillis()+600000,data));
        }
        return output;
    }

    @PostMapping("/image/{id}/rerun")
    Output rerun(@AuthenticationPrincipal Account user,@PathVariable Long id,@RequestParam Integer threshold){
        Source source;
        synchronized(this){
            expireSources();
            source=sources.get(id);
        }
        if(!user.id.equals(flow.owned(user,id).inspectorId)) throw new NoSuchElementException();
        if(source==null || source.owner()!=user.id) throw new ResponseStatusException(HttpStatus.GONE);
        return analyze(user,source.bytes(),false,threshold);
    }

    @GetMapping("/health") Object health(){
        try {
            var result = flow.engine.health();
            flow.systemLog.engine("ONLINE".equals(result.path("status").asText()));
            return result;
        } catch (Exception e) {
            flow.systemLog.engine(false);
            return Map.of("status","OFFLINE");
        }
    }
    @PostMapping(value="/image",consumes="multipart/form-data")
    Output image(@AuthenticationPrincipal Account user,@RequestParam MultipartFile file,
                 @RequestParam(required=false) Integer threshold,@RequestParam(defaultValue="false") boolean manual) throws IOException {
        if(file.isEmpty() || file.getSize()>12*1024*1024) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        byte[] data=file.getBytes();
        return analyze(user,data,manual,threshold);
    }
    @ResponseStatus(HttpStatus.ACCEPTED)
    @PostMapping(value="/video",consumes="multipart/form-data")
    Inspection video(@AuthenticationPrincipal Account user,@RequestParam MultipartFile file,@RequestParam(required=false) Integer threshold) throws IOException {
        if(file.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        return flow.video(user,file.getBytes(),threshold);
    }
    @GetMapping("/inspections") List<Inspection> history(@AuthenticationPrincipal Account user){
        return flow.list(user);
    }
    @GetMapping("/inspections/{id}") View detail(@AuthenticationPrincipal Account user,@PathVariable Long id){
        return flow.detail(user,id);
    }
    @GetMapping("/records") List<Map<String,Object>> summaries(@AuthenticationPrincipal Account user){
        return flow.records.summaries(user.id,user.admin());
    }
    @GetMapping("/analytics") Object analytics(@AuthenticationPrincipal Account user){
        var rows=flow.list(user);
        var completed=rows.stream().filter(r->r.status.equals("COMPLETED")).toList();
        var scores=new DoubleSummaryStatistics();
        int reports=0;
        for(var r:completed){
            for(var d:flow.detections.findByInspectionId(r.id))scores.accept(d.score);
            for(var e:storage.files.findByInspectionId(r.id))if("REPORT".equals(e.kind))reports++;
        }
        return Map.of("totalScans",rows.size(),"missingStones",scores.getCount(),
            "averageConfidence",Math.round(scores.getAverage()*1000)/10.0,"reportsGenerated",reports,
            "failed",rows.stream().filter(r->r.status.equals("FAILED")).count(),"completed",completed.size());
    }
    @PostMapping("/inspections/{id}/report") @Transactional
    public Evidence report(@AuthenticationPrincipal Account user,@PathVariable Long id) throws IOException {
        var view=flow.detail(user,id);
        if(!"COMPLETED".equals(view.inspection().status))throw new ResponseStatusException(HttpStatus.CONFLICT);
        flow.accounts.audit(user,"REPORT "+id);
        return storage.report(view);
    }
    @GetMapping("/files/{id}") ResponseEntity<byte[]> file(@AuthenticationPrincipal Account user,@PathVariable Long id)
            throws IOException {
        var file=storage.files.findById(id).orElseThrow();
        flow.owned(user,file.inspectionId);
        var response=ResponseEntity.ok().contentType(MediaType.parseMediaType(file.mime)).cacheControl(CacheControl.noStore());
        if("REPORT".equals(file.kind))response.header("Content-Disposition","attachment; filename=inspection-"+file.inspectionId+".pdf");
        return response.body(Files.readAllBytes(storage.resolve(file.path)));
    }
    @PutMapping("/admin/verify/{id}") Inspection verify(@AuthenticationPrincipal Account user,@PathVariable Long id){
        var r=flow.owned(user,id);
        if(!"COMPLETED".equals(r.status)||r.count==0)throw new ResponseStatusException(HttpStatus.CONFLICT);
        r.verified=true;
        flow.accounts.audit(user,"VERIFIED "+id);
        return flow.records.save(r);
    }
    @DeleteMapping("/admin/inspections/{id}") void delete(@AuthenticationPrincipal Account user,@PathVariable Long id){
        var view=flow.detail(user,id);
        if("RUNNING".equals(view.inspection().status))throw new ResponseStatusException(HttpStatus.CONFLICT);
        flow.records.deleteById(id);
        synchronized(this){sources.remove(id);}
        flow.accounts.audit(user,"DELETE "+id);
        view.files().forEach(storage::remove);
    }
}

@RestControllerAdvice
class Errors {
    @ExceptionHandler(NoSuchElementException.class) @ResponseStatus(HttpStatus.NOT_FOUND)
    void missing(){}
    @ExceptionHandler({org.springframework.dao.DataIntegrityViolationException.class,
        org.springframework.dao.OptimisticLockingFailureException.class})
    @ResponseStatus(HttpStatus.CONFLICT) void conflict(){}
}

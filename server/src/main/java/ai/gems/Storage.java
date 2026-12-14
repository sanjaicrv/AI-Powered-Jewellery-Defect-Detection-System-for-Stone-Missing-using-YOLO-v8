package ai.gems;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.*;

@Service @RequiredArgsConstructor
class Storage {
    final FilesRepo files;
    final Path root=Path.of(System.getenv().getOrDefault("GG_STORAGE",System.getenv("GG_DATA")+"/storage")).toAbsolutePath().normalize();

    Path resolve(String relative) {
        var path=root.resolve(relative).normalize();
        if(!path.startsWith(root)) throw new IllegalArgumentException();
        return path;
    }

    Evidence save(Inspection row,String kind,byte[] data) {
        Evidence e=new Evidence();
        e.inspectionId=row.id;
        e.kind=kind;
        e.frameNumber=row.frames;
        String suffix=kind.equals("REPORT")?"pdf":data[0]==(byte)137?"png":data[0]==82?"webp":"jpeg";
        e.mime=kind.equals("REPORT")?"application/pdf":"image/"+suffix;
        e.path=row.id+"/"+UUID.randomUUID()+"."+suffix;
        Path path=resolve(e.path);
        try {
            Files.createDirectories(path.getParent());
            Files.write(path,data,StandardOpenOption.CREATE_NEW);
            if(TransactionSynchronizationManager.isSynchronizationActive())
                TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization(){
                    public void afterCompletion(int status) {
                        if(status==STATUS_ROLLED_BACK) remove(e);
                    }
                });
            return files.save(e);
        } catch(IOException ex) { throw new UncheckedIOException(ex); }
    }

    void remove(Evidence e) {
        try {Files.deleteIfExists(resolve(e.path));}
        catch(IOException ex) {throw new UncheckedIOException(ex);}
    }

    Evidence report(View view) throws IOException {
        return save(view.inspection(),"REPORT",new InspectionPdf(this,view).render());
    }
}

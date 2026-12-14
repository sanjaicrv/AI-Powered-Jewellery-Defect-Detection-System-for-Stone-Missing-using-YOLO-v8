package ai.gems;

import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.function.Consumer;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.*;

record Box(String label,double score,double x1,double y1,double x2,double y2) {
    boolean overlaps(Box b) {
        double intersection=Math.max(0,Math.min(x2,b.x2)-Math.max(x1,b.x1))
            * Math.max(0,Math.min(y2,b.y2)-Math.max(y1,b.y1));
        return intersection > .25 * ((x2-x1)*(y2-y1)+(b.x2-b.x1)*(b.y2-b.y1)-intersection);
    }
}
record Frame(String model,double ms,List<Box> boxes,byte[] annotated,byte[] original,long offsetMs,boolean done) {}

@Service
class Engine {
    private final HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1)
        .connectTimeout(Duration.ofSeconds(3)).build();
    private final ObjectMapper json = new ObjectMapper().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://127.0.0.1:8091/"+path))
            .header("X-Engine-Key",System.getenv("GG_AI"));
    }

    JsonNode health() throws Exception {
        var response=http.send(request("health").timeout(Duration.ofSeconds(4)).build(),HttpResponse.BodyHandlers.ofString());
        if(response.statusCode()!=200) throw new IOException();
        return json.readTree(response.body());
    }

    void predict(Inspection row,byte[] bytes,Consumer<Frame> consume) throws Exception {
        boolean video="VIDEO".equals(row.type);
        var req=request("predict?conf="+row.confidence+"&size="+row.resolution+"&video="+video)
            .timeout(Duration.ofSeconds(video?600:45)).POST(HttpRequest.BodyPublishers.ofByteArray(bytes)).build();
        var response=http.send(req,HttpResponse.BodyHandlers.ofInputStream());
        try(var reader=new BufferedReader(new InputStreamReader(response.body()))) {
            if(response.statusCode()!=200) throw new IOException("Engine response "+response.statusCode());
            String line;
            while((line=reader.readLine())!=null) {
                Frame frame=json.readValue(line,Frame.class);
                if(frame.done()) return;
                consume.accept(frame);
                if(!video) return;
            }
            throw new EOFException("Incomplete inference");
        }
    }
}

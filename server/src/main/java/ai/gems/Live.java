package ai.gems;

import java.util.*;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.Authentication;
import org.springframework.web.socket.*;
import org.springframework.web.socket.config.annotation.*;
import org.springframework.web.socket.handler.BinaryWebSocketHandler;
import com.fasterxml.jackson.databind.ObjectMapper;

@Configuration @EnableWebSocket @RequiredArgsConstructor
class Live implements WebSocketConfigurer {
    final Workflow flow;
    final ObjectMapper json;

    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry){
        registry.addHandler(new BinaryWebSocketHandler(){
            public void afterConnectionEstablished(WebSocketSession socket) throws Exception {
                socket.setBinaryMessageSizeLimit(4*1024*1024);
                var principal=(Authentication)socket.getPrincipal();
                var session=flow.begin((Account)principal.getPrincipal(),"LIVE",null);
                socket.getAttributes().put("inspection",session);
                socket.getAttributes().put("expires",principal.getCredentials());
            }
            protected void handleBinaryMessage(WebSocketSession socket,BinaryMessage message) throws Exception {
                Session session=(Session)socket.getAttributes().get("inspection");
                var user=flow.accounts.users.findById(session.user.id).orElseThrow();
                if(!user.active || user.revision!=session.user.revision ||
                   Instant.now().isAfter((Instant)socket.getAttributes().get("expires"))){
                    socket.close(CloseStatus.POLICY_VIOLATION);
                    return;
                }
                var buffer=message.getPayload();
                // Legacy frames use flags 0/1. Bit 1 adds a percent byte.
                int flags=buffer.hasRemaining()?Byte.toUnsignedInt(buffer.get()):255;
                if(flags>3 || buffer.remaining() <= (flags>=2?1:0)){
                    socket.close(CloseStatus.BAD_DATA);
                    return;
                }
                boolean manual=(flags&1)!=0;
                if(flags>=2){
                    int percent=Byte.toUnsignedInt(buffer.get());
                    if(percent<1 || percent>100){
                        socket.close(CloseStatus.BAD_DATA);
                        return;
                    }
                    if(session.row.frames==0 || session.row.confidence!=percent/100.0){
                        flow.accounts.audit(user,"LIVE "+session.row.id+" frame "+(session.row.frames+1)+" threshold "+percent+"%");
                    }
                    session.row.confidence=percent/100.0;
                }
                byte[] bytes=new byte[buffer.remaining()];
                buffer.get(bytes);
                try {
                    Output result=flow.process(session,bytes,manual);
                    socket.sendMessage(new TextMessage(json.writeValueAsString(result)));
                } catch(Exception e){socket.close(CloseStatus.SERVER_ERROR);}
            }
            public void afterConnectionClosed(WebSocketSession socket,CloseStatus status) {
                Session session=(Session)socket.getAttributes().get("inspection");
                if(session!=null) flow.finish(session,status.getCode()==1000);
            }
        },"/api/live").setAllowedOrigins("http://127.0.0.1:8090","http://localhost:8090");
    }
}

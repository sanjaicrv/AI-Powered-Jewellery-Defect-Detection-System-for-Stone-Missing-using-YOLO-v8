package ai.gems;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

@Controller
class Routes {
    @GetMapping({"/get-started","/login","/login/inspector","/login/admin","/register","/dashboard","/profile",
        "/image","/video","/history","/reports","/settings","/documentation","/live"})
    String index(){return "forward:/index.html";}
}

@Controller
@ConditionalOnProperty(name="GG_DB_PORT",havingValue="33318")
class TestMarker {
    @GetMapping("/test-mode") @ResponseBody String mode(){return "isolated";}
}

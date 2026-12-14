package ai.gems;

import java.time.Instant;
import java.util.*;
import jakarta.validation.constraints.*;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

record Credentials(@NotBlank @Email @Size(max=200) String email, @NotBlank @Size(max=72) String password) {}
record Signup(@NotBlank @Size(max=100) String name, @NotBlank @Email @Size(max=200) String email,
              @NotBlank @Size(min=10,max=72) String password) {}
record Rename(@NotBlank @Size(max=100) String name) {}
record Manage(@NotBlank @Size(max=100) String name, boolean active) {}
record Options(@DecimalMin("0.01") @DecimalMax("1") double confidence, @Min(320) @Max(1280) int resolution,
               boolean autoCapture, boolean registration) {}

@Service @RequiredArgsConstructor
class Accounts {
    final Users users;
    final BCryptPasswordEncoder passwords;
    final Logs logs;
    final JwtEncoder encoder;
    final ConfigRepo config;

    void audit(Account user, String action) {
        Audit event = new Audit();
        event.actor = user == null ? null : user.id;
        event.action = action;
        logs.save(event);
    }

    void bootstrap() {
        var email = System.getenv("GG_ADMIN_EMAIL");
        if (email == null || users.existsByRole("ADMIN")) return;
        create(new Signup("Administrator", email, System.getenv("GG_ADMIN_PASSWORD")), true);
    }

    Account create(Signup form, boolean admin) {
        Account u = new Account();
        u.name = form.name().strip();
        u.email = form.email().strip().toLowerCase(Locale.ROOT);
        if (users.findByEmail(u.email).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT);
        if (form.password().length()<10 || form.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        u.passwordHash = passwords.encode(form.password());
        u.role = admin ? "ADMIN" : "INSPECTOR";
        u = users.save(u);
        audit(u,"ACCOUNT_CREATED");
        return u;
    }

    Account signIn(Account u, HttpServletResponse res) {
        var now = Instant.now();
        var claims = JwtClaimsSet.builder().subject(u.id.toString()).issuedAt(now)
            .expiresAt(now.plusSeconds(28800)).claim("rev",""+u.revision).build();
        String token = encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
        cookie(res,token,28800);
        audit(u,"LOGIN");
        return u;
    }

    void cookie(HttpServletResponse res, String token, int seconds) {
        res.addHeader("Set-Cookie",ResponseCookie.from("guard",token).httpOnly(true)
                .sameSite("Strict").path("/api").maxAge(seconds).build().toString());
    }
}

@RestController @RequestMapping("/api") @RequiredArgsConstructor
class AccountController {
    final Accounts accounts;

    @GetMapping("/access") Map<String, Boolean> access() {
        return Map.of("registration", settings().registration);
    }

    @PostMapping("/login") Account login(@Valid @RequestBody Credentials c, HttpServletResponse res) {
        return authenticate(c, res, false);
    }

    @PostMapping("/login/admin") Account adminLogin(@Valid @RequestBody Credentials c, HttpServletResponse res) {
        return authenticate(c, res, true);
    }

    private Account authenticate(Credentials c, HttpServletResponse res, boolean adminOnly) {
        var u = accounts.users.findByEmail(c.email().toLowerCase(Locale.ROOT)).orElse(null);
        if (u == null || !u.active || !accounts.passwords.matches(c.password(),u.passwordHash)) {
            accounts.audit(u,"LOGIN_FAILED");
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        if (adminOnly && !u.admin()) {
            accounts.audit(u,"ADMIN_LOGIN_DENIED");
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        return accounts.signIn(u,res);
    }
    @PostMapping("/register") Account register(@Valid @RequestBody Signup c, HttpServletResponse res) {
        if (!settings().registration) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return accounts.signIn(accounts.create(c,false),res);
    }
    @PostMapping("/logout") void logout(@AuthenticationPrincipal Account u, HttpServletResponse res) {
        u.revision++;
        accounts.users.save(u);
        accounts.cookie(res,"",0);
        accounts.audit(u,"LOGOUT");
    }
    @GetMapping("/me") Account me(@AuthenticationPrincipal Account u) { return u; }
    @PutMapping("/me") Account edit(@AuthenticationPrincipal Account u,@Valid @RequestBody Rename form) {
        u.name=form.name().strip();
        accounts.audit(u,"PROFILE");
        return accounts.users.save(u);
    }
    @GetMapping("/settings") Settings settings() {return accounts.config.findById(1L).orElseThrow();}
    @PutMapping("/admin/settings") Settings update(@AuthenticationPrincipal Account u,@Valid @RequestBody Options opts) {
        if(opts.resolution()%32!=0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        Settings s = settings();
        s.resolution=opts.resolution();
        s.confidence=opts.confidence();
        s.autoCapture=opts.autoCapture();
        s.registration=opts.registration();
        accounts.audit(u,"SETTINGS_CHANGED");
        return accounts.config.save(s);
    }
    @GetMapping("/admin/users") List<Account> users(){return accounts.users.findAll();}
    @PostMapping("/admin/users") Account add(@AuthenticationPrincipal Account u,@Valid @RequestBody Signup form) {
        Account inspector=accounts.create(form,false);
        accounts.audit(u,"CREATE "+inspector.id);
        return inspector;
    }
    @PutMapping("/admin/users/{id}") Account manage(@AuthenticationPrincipal Account u,@PathVariable Long id,
                                                    @Valid @RequestBody Manage form) {
        Account target=accounts.users.findById(id).filter(a->!a.admin()).orElseThrow();
        target.name=form.name().strip();
        target.active=form.active();
        target.revision++;
        accounts.audit(u,"UPDATE "+id+" active="+target.active);
        return accounts.users.save(target);
    }
    @GetMapping("/admin/audit") List<Audit> audit(){return accounts.logs.findTop500ByOrderByIdDesc();}
}

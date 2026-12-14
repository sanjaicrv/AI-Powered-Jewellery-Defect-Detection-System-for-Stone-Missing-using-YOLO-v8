package ai.gems;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.time.Instant;
import java.util.*;
import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

@Configuration
class Security {
    private final SecretKeySpec key = new SecretKeySpec(System.getenv("GG_SECRET").getBytes(), "HmacSHA256");

    @Bean BCryptPasswordEncoder passwords() { return new BCryptPasswordEncoder(12); }
    @Bean JwtEncoder encoder() { return new NimbusJwtEncoder(new ImmutableSecret<>(key)); }
    @Bean JwtDecoder decoder() { return NimbusJwtDecoder.withSecretKey(key).build(); }

    @Bean SecurityFilterChain chain(HttpSecurity http, Users users, JwtDecoder decoder) throws Exception {
        // Loopback only. Require exact same-origin for browser mutations and WebSocket upgrades.
        return http.csrf(c -> c.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .logout(c -> c.disable())
            .exceptionHandling(e -> e.authenticationEntryPoint((r,s,x) -> s.setStatus(401)))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/api/access","/api/login","/api/login/admin","/api/register").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll())
            .addFilterBefore(new OncePerRequestFilter() {
                protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
                        throws java.io.IOException, ServletException {
                    String origin = req.getHeader("Origin");
                    String host = req.getHeader("Host");
                    if (!Set.of("127.0.0.1:8090","localhost:8090").contains(host)
                            || (origin != null && !origin.equals("http://" + host))
                            || (origin == null && !"GET".equals(req.getMethod()) && !"guard".equals(req.getHeader("X-Client")))) {
                        res.setStatus(403);
                        return;
                    }
                    var cookie = WebUtils.getCookie(req,"guard");
                    if (cookie != null) {
                        try {
                            Jwt jwt = decoder.decode(cookie.getValue());
                            var account = users.findById(Long.valueOf(jwt.getSubject())).orElse(null);
                            if (account != null && account.active && jwt.getExpiresAt().isAfter(Instant.now())
                                    && jwt.getClaimAsString("rev").equals(""+account.revision)) {
                                var auth = new UsernamePasswordAuthenticationToken(account, jwt.getExpiresAt(),
                                    List.of(new SimpleGrantedAuthority("ROLE_"+account.role)));
                                SecurityContextHolder.getContext().setAuthentication(auth);
                            }
                        } catch (JwtException | IllegalArgumentException ignored) { }
                    }
                    chain.doFilter(req,res);
                }
            }, AnonymousAuthenticationFilter.class).build();
    }
}

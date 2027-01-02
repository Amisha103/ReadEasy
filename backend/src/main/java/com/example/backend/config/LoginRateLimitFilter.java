package com.example.backend.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.Objects;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.web.filter.OncePerRequestFilter;

class LoginRateLimitFilter extends OncePerRequestFilter {
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private final StringRedisTemplate redis;
    private final PathPatternRequestMatcher login =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/login");

    LoginRateLimitFilter(StringRedisTemplate redis) {
        this.redis = redis;
    }

    static String accountKey(HttpServletRequest request) {
        String email = Objects.requireNonNullElse(request.getParameter("username"), "");
        return "login:" + request.getRemoteAddr() + ":" + email.toLowerCase();
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !login.matches(request);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        if (count(accountKey(request)) > 5 || count("login:" + request.getRemoteAddr()) > 30) {
            response.setStatus(429);
            return;
        }
        chain.doFilter(request, response);
    }

    private long count(String key) {
        long value = Objects.requireNonNull(redis.opsForValue().increment(key));
        if (value == 1) redis.expire(key, WINDOW);
        return value;
    }
}

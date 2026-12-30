package com.example.backend.user;

import com.example.backend.user.AppUser;
import com.example.backend.user.AppUserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class AuthController {
    record Register(@NotBlank @Email String email,
                    @NotNull @Size(min = 8, max = 72) String password) {}

    private final AppUserRepository users;
    private final PasswordEncoder encoder;

    AuthController(AppUserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    void register(@Valid @RequestBody Register request) {
        String email = request.email().toLowerCase();
        if (users.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
        users.save(new AppUser(email, encoder.encode(request.password())));
    }

    @GetMapping("/me")
    String me(Principal principal) {
        return principal.getName();
    }
}
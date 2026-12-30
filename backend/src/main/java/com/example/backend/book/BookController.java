package com.example.backend.book;

import java.io.IOException;
import java.nio.file.*;
import java.security.Principal;
import java.util.*;

import com.example.backend.user.AppUser;
import com.example.backend.user.AppUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/books")
public class BookController {
    record BookView(Long id, String title) {}

    private final BookRepository books;
    private final AppUserRepository users;
    private final Path uploadDir;

    BookController(BookRepository books, AppUserRepository users,
                   @Value("${app.upload-dir}") Path uploadDir) {
        this.books = books;
        this.users = users;
        this.uploadDir = uploadDir;
    }

    @GetMapping
    List<BookView> list(Principal principal) {
        return books.findByOwnerEmailOrderByIdDesc(principal.getName()).stream()
                .map(b -> new BookView(b.getId(), b.getTitle()))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    void upload(@RequestParam("file") MultipartFile file, Principal principal)
            throws IOException {
        String name = Objects.requireNonNullElse(file.getOriginalFilename(), "");
        if (!name.toLowerCase().endsWith(".epub")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        String title = name.substring(0, name.length() - 5);
        if (title.length() > 255) title = title.substring(0, 255);

        String storedName = UUID.randomUUID() + ".epub";
        Files.createDirectories(uploadDir);
        file.transferTo(uploadDir.resolve(storedName));

        AppUser owner = users.findByEmail(principal.getName()).orElseThrow();
        books.save(new Book(owner, title, storedName));
    }
} 
package com.example.backend.book;

import com.example.backend.user.AppUser;
import com.example.backend.user.AppUserRepository;
import java.io.IOException;
import java.nio.file.*;
import java.security.Principal;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/books")
public class BookController {
    record BookView(Long id, String title, boolean pdf) {}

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
                .map(b -> new BookView(b.getId(), b.getTitle(),
                        b.getFileName().endsWith(".pdf")))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    void upload(@RequestParam("file") MultipartFile file, Principal principal)
            throws IOException {
        String name = Objects.requireNonNullElse(file.getOriginalFilename(), "");
        String lower = name.toLowerCase();
        String ext = lower.endsWith(".pdf") ? ".pdf"
                : lower.endsWith(".epub") ? ".epub" : null;
        if (ext == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Only PDF and EPUB files are allowed");
        }
        if (books.countByOwnerEmail(principal.getName()) >= 50) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Library is full (50 books). Delete one first");
        }
        try (var in = file.getInputStream()) {
            String start = new String(in.readNBytes(4),
                    java.nio.charset.StandardCharsets.ISO_8859_1);
            if (ext.equals(".pdf") ? !start.equals("%PDF") : !start.startsWith("PK")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "This file is not a valid " + ext.substring(1).toUpperCase());
            }
        }
        String title = name.substring(0, name.length() - ext.length());
        if (title.length() > 255) title = title.substring(0, 255);

        String storedName = UUID.randomUUID() + ext;
        Files.createDirectories(uploadDir);
        file.transferTo(uploadDir.resolve(storedName));

        AppUser owner = users.findByEmail(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        books.save(new Book(owner, title, storedName));
    }

    @GetMapping("/{id}/file")
    ResponseEntity<Resource> file(@PathVariable Long id, Principal principal) {
        Book book = books.findByIdAndOwnerEmail(id, principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        Resource resource =
                new FileSystemResource(uploadDir.resolve(book.getFileName()));
        if (!resource.exists()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return ResponseEntity.ok()
                .contentType(book.getFileName().endsWith(".pdf")
                        ? MediaType.APPLICATION_PDF
                        : MediaType.parseMediaType("application/epub+zip"))
                .body(resource);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id, Principal principal) throws IOException {
        Book book = owned(id, principal);
        books.delete(book); // phrases and notes are removed by the database
        Files.deleteIfExists(uploadDir.resolve(book.getFileName()));
    }

    record Progress(String position) {}

    @GetMapping("/{id}/progress")
    Progress progress(@PathVariable Long id, Principal principal) {
        return new Progress(owned(id, principal).getLastPosition());
    }

    @PutMapping("/{id}/progress")
    void saveProgress(@PathVariable Long id, @RequestBody Progress progress,
                      Principal principal) {
        String position = progress.position();
        if (position == null || position.length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        Book book = owned(id, principal);
        book.setLastPosition(position);
        books.save(book);
    }

    private Book owned(Long id, Principal principal) {
        return books.findByIdAndOwnerEmail(id, principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
package com.example.backend.note;

import com.example.backend.book.BookRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/books/{bookId}/notes")
public class NoteController {
    record NewNote(@NotBlank @Size(max = 10000) String content,
                   @Size(max = 2000) String location) {}

    private final NoteRepository notes;
    private final BookRepository books;

    NoteController(NoteRepository notes, BookRepository books) {
        this.notes = notes;
        this.books = books;
    }

    @GetMapping
    List<Note> list(@PathVariable Long bookId, Principal principal) {
        checkOwner(bookId, principal);
        return notes.findByBookIdOrderByIdDesc(bookId);
    }

    @PostMapping
    Note add(@PathVariable Long bookId, @Valid @RequestBody NewNote body,
             Principal principal) {
        checkOwner(bookId, principal);
        return notes.save(new Note(bookId, body.content(), body.location()));
    }

    @DeleteMapping("/{id}")
    void delete(@PathVariable Long bookId, @PathVariable Long id,
                Principal principal) {
        checkOwner(bookId, principal);
        notes.findByIdAndBookId(id, bookId).ifPresent(notes::delete);
    }

    private void checkOwner(Long bookId, Principal principal) {
        books.findByIdAndOwnerEmail(bookId, principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
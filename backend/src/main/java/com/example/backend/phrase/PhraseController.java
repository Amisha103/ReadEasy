package com.example.backend.phrase;

import com.example.backend.book.BookRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/books/{bookId}/phrases")
public class PhraseController {
    record NewPhrase(@NotBlank @Size(max = 5000) String text,
                     @NotBlank @Size(max = 2000) String location) {}

    private final PhraseRepository phrases;
    private final BookRepository books;

    PhraseController(PhraseRepository phrases, BookRepository books) {
        this.phrases = phrases;
        this.books = books;
    }

    @GetMapping
    List<Phrase> list(@PathVariable Long bookId, Principal principal) {
        checkOwner(bookId, principal);
        return phrases.findByBookIdOrderByIdDesc(bookId);
    }

    @PostMapping
    Phrase add(@PathVariable Long bookId, @Valid @RequestBody NewPhrase body,
               Principal principal) {
        checkOwner(bookId, principal);
        return phrases.save(new Phrase(bookId, body.text(), body.location()));
    }

    @DeleteMapping("/{id}")
    void delete(@PathVariable Long bookId, @PathVariable Long id,
                Principal principal) {
        checkOwner(bookId, principal);
        phrases.findByIdAndBookId(id, bookId).ifPresent(phrases::delete);
    }

    private void checkOwner(Long bookId, Principal principal) {
        books.findByIdAndOwnerEmail(bookId, principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
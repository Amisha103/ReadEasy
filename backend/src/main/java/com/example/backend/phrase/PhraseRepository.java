package com.example.backend.phrase;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PhraseRepository extends JpaRepository<Phrase, Long> {
    List<Phrase> findByBookIdOrderByIdDesc(Long bookId);
    Optional<Phrase> findByIdAndBookId(Long id, Long bookId);
}
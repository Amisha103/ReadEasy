package com.example.backend.note;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NoteRepository extends JpaRepository<Note, Long> {
    List<Note> findByBookIdOrderByIdDesc(Long bookId);
    Optional<Note> findByIdAndBookId(Long id, Long bookId);
}
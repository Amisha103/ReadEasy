package com.example.backend.book;

import java.util.List;
import java.util.Optional;

import com.example.backend.book.Book;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByOwnerEmailOrderByIdDesc(String email);
    Optional<Book> findByIdAndOwnerEmail(Long id, String email);
}
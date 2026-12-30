package com.example.backend.book;

import java.util.List;

import com.example.backend.book.Book;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByOwnerEmailOrderByIdDesc(String email);
}
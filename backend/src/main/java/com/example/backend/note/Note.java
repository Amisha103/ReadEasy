package com.example.backend.note;

import jakarta.persistence.*;

@Entity
public class Note {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long bookId;
    private String content;
    private String location;

    protected Note() {}

    public Note(Long bookId, String content, String location) {
        this.bookId = bookId;
        this.content = content;
        this.location = location;
    }

    public Long getId() { return id; }
    public String getContent() { return content; }
    public String getLocation() { return location; }
}
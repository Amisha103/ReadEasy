package com.example.backend.phrase;

import jakarta.persistence.*;

@Entity
public class Phrase {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long bookId;
    private String text;
    private String location;

    protected Phrase() {}

    public Phrase(Long bookId, String text, String location) {
        this.bookId = bookId;
        this.text = text;
        this.location = location;
    }

    public Long getId() { return id; }
    public String getText() { return text; }
    public String getLocation() { return location; }
}
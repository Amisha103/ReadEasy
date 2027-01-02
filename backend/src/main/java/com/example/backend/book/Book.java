package com.example.backend.book;

import com.example.backend.user.AppUser;
import jakarta.persistence.*;

@Entity
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    private AppUser owner;

    private String title;
    private String fileName;
    private String lastPosition;

    protected Book() {}

    public Book(AppUser owner, String title, String fileName) {
        this.owner = owner;
        this.title = title;
        this.fileName = fileName;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getFileName() { return fileName; }
    public String getLastPosition() { return lastPosition; }
    public void setLastPosition(String lastPosition) { this.lastPosition = lastPosition; }
}
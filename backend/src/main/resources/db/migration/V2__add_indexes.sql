CREATE INDEX idx_book_owner ON book(owner_id);
CREATE INDEX idx_phrase_book ON phrase(book_id);
CREATE INDEX idx_note_book ON note(book_id);
CREATE INDEX idx_vocabulary_book ON vocabulary(book_id);

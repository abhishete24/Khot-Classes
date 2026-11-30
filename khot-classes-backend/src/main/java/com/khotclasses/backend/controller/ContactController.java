package com.khotclasses.backend.controller;

import com.khotclasses.backend.model.ContactMessage;
import com.khotclasses.backend.repository.ContactMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ContactController {

    private final ContactMessageRepository repository;

    @PostMapping("/contact")
    public ResponseEntity<String> submitContactMessage(@RequestBody ContactMessage message) {
        repository.save(message);
        return ResponseEntity.ok("Message received securely.");
    }

    @GetMapping("/admin/contact-messages")
    public ResponseEntity<List<ContactMessage>> getAllMessages() {
        return ResponseEntity.ok(repository.findAllByOrderBySubmittedAtDesc());
    }

    @DeleteMapping("/admin/contact-messages/{id}")
    public ResponseEntity<String> deleteMessage(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok("Message deleted");
    }
}

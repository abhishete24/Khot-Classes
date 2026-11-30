package com.khotclasses.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "enrollment_requests")
@Data
public class EnrollmentRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User student;

    private String standard;
    private String subjects;
    private String studentName;
    private String mobileNumber;
    private String parentName;
    private String parentContact;
    private String previousSchool;
    private String address;

    @Column(nullable = false)
    private String status = "PENDING"; // PENDING, APPROVED, REJECTED

    private LocalDateTime submittedAt;
}

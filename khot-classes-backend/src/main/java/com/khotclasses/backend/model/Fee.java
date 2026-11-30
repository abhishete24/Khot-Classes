package com.khotclasses.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "fees")
public class Fee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User student;

    private String feeMonth; // e.g. "October 2026"
    private Double totalAmount;
    private Double paidAmount;
    private Double pendingAmount;
    private String status; // PENDING, PARTIAL, PAID
    private LocalDate dueDate;
}

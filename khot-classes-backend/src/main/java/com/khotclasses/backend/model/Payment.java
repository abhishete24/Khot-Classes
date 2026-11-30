package com.khotclasses.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User student;

    // Optional relation to specific Fee
    @ManyToOne
    @JoinColumn(name = "fee_id")
    private Fee fee;

    private String transactionId;
    private String paymentMode; // e.g. "Online / UPI", "Cash", "Card"

    private String monthFor;
    private Double amount;
    private LocalDateTime paymentDate;
    private String status; // SUCCESS, PENDING, FAILED
    private String receiptUrl;
}

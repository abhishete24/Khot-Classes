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
@Table(name = "manual_receipts")
public class ManualReceipt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String studentName;

    @Column(nullable = false)
    private String standard; // "5th Standard", "6th Standard", "7th Standard"

    @Column(nullable = false)
    private String paymentMode; // "Cash (Office Desk)" or "Online / UPI"

    private String transactionId;

    private String feeDescription;

    @Column(nullable = false)
    private Double amount;

    private LocalDateTime paymentDate;
}

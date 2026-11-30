package com.khotclasses.backend.controller;

import com.khotclasses.backend.dto.student.PaymentRequest;
import com.khotclasses.backend.model.Fee;
import com.khotclasses.backend.model.Payment;
import com.khotclasses.backend.model.User;
import com.khotclasses.backend.repository.FeeRepository;
import com.khotclasses.backend.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;

    @PostMapping("/pay")
    public ResponseEntity<?> processPayment(
            @AuthenticationPrincipal User student,
            @RequestBody(required = false) PaymentRequest request
    ) {
        try {
            // Find current pending fee
            List<Fee> fees = feeRepository.findByStudentOrderByDueDateDesc(student);
            if (fees.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "No fee records found for this student."));
            }

            Fee currentFee = fees.get(0);
            if (currentFee.getPendingAmount() <= 0) {
                return ResponseEntity.badRequest().body(Map.of("message", "All dues are already cleared."));
            }

            double amount = currentFee.getPendingAmount();
            if (request != null && request.getAmount() != null && request.getAmount() > 0) {
                amount = request.getAmount();
                if (amount > currentFee.getPendingAmount()) {
                    amount = currentFee.getPendingAmount();
                }
            }

            // Flexible amount validation: minimum ₹1000 unless remaining total due is less than ₹1000
            if (amount < 1000 && currentFee.getPendingAmount() >= 1000) {
                return ResponseEntity.badRequest().body(Map.of("message", "Minimum payment amount is ₹1000."));
            } else if (currentFee.getPendingAmount() < 1000 && amount != currentFee.getPendingAmount()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Please clear the exact remaining due of ₹" + currentFee.getPendingAmount()));
            }

            String paymentMode = (request != null && request.getPaymentMode() != null && !request.getPaymentMode().isBlank())
                    ? request.getPaymentMode()
                    : "UPI QR (Gouri Khot - sachinkhot7646-2@okaxis)";

            // Mandatory UTR validation to prevent fake / unverified fee receipts
            if (request == null || request.getUtrNumber() == null || request.getUtrNumber().trim().length() < 6) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message", "Please enter the valid 12-digit UPI UTR / Transaction Reference Number from your payment app."
                ));
            }

            String utr = request.getUtrNumber().trim();
            String transactionId = "UPI-UTR-" + utr;

            // Check if this UTR has already been submitted to prevent duplicate claims
            boolean utrExists = paymentRepository.findAll().stream()
                    .anyMatch(p -> transactionId.equalsIgnoreCase(p.getTransactionId()));
            if (utrExists) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message", "This UPI Reference (UTR: " + utr + ") has already been submitted. Please check your transaction history."
                ));
            }

            // Record payment with PENDING_VERIFICATION status
            Payment payment = Payment.builder()
                    .student(student)
                    .fee(currentFee)
                    .transactionId(transactionId)
                    .paymentMode(paymentMode)
                    .monthFor(currentFee.getFeeMonth())
                    .amount(amount)
                    .paymentDate(LocalDateTime.now())
                    .status("PENDING_VERIFICATION")
                    .receiptUrl("/receipt/" + transactionId)
                    .build();
            paymentRepository.save(payment);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Payment reference submitted! Your payment of ₹" + amount + " (UTR: " + utr + ") is under admin verification.",
                    "transactionId", transactionId,
                    "amount", amount,
                    "paymentMode", paymentMode,
                    "remainingDue", currentFee.getPendingAmount(),
                    "status", "PENDING_VERIFICATION"
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Payment processing failed: " + e.getMessage()));
        }
    }
}

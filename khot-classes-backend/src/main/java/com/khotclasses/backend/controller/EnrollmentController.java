package com.khotclasses.backend.controller;

import com.khotclasses.backend.model.EnrollmentRequest;
import com.khotclasses.backend.model.Fee;
import com.khotclasses.backend.model.User;
import com.khotclasses.backend.repository.EnrollmentRequestRepository;
import com.khotclasses.backend.repository.FeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentRequestRepository repository;
    private final FeeRepository feeRepository;

    public static double calculateFee(String standard, String subjects) {
        double fullFee = 14000.0;
        if (standard != null) {
            String std = standard.toLowerCase();
            if (std.contains("8")) {
                fullFee = 9000.0;
            } else if (std.contains("9")) {
                fullFee = 14000.0;
            } else if (std.contains("10")) {
                fullFee = 14000.0;
            }
        }

        if (subjects == null || subjects.isBlank()) {
            return fullFee;
        }

        String subLower = subjects.toLowerCase();
        boolean hasMath = subLower.contains("math");
        boolean hasSci = subLower.contains("sci");

        if (hasMath && hasSci) {
            return fullFee; // Both subjects = 100% full course fee
        } else if (hasMath || hasSci) {
            return fullFee / 2.0; // Single subject = 50% half fee
        }

        return fullFee;
    }

    public static String getFeeDescription(String standard, String subjects) {
        String base = (standard != null ? standard : "Course") + " Tuition";
        if (subjects == null || subjects.isBlank()) {
            return base + " (Full Course)";
        }
        String subLower = subjects.toLowerCase();
        boolean hasMath = subLower.contains("math");
        boolean hasSci = subLower.contains("sci");
        if (hasMath && hasSci) {
            return base + " (Maths & Science - Full Fee)";
        } else if (hasMath) {
            return base + " (Mathematics - Single Subject Half Fee)";
        } else if (hasSci) {
            return base + " (Science - Single Subject Half Fee)";
        }
        return base;
    }

    @PostMapping
    public ResponseEntity<EnrollmentRequest> submitEnrollment(@AuthenticationPrincipal User student, @RequestBody EnrollmentRequest request) {
        request.setStudent(student);
        request.setSubmittedAt(LocalDateTime.now());
        request.setStatus("PENDING");
        EnrollmentRequest saved = repository.save(request);

        // Dynamically initialize or update Fee record based on standard and subjects
        if (student != null) {
            double calculatedFee = calculateFee(request.getStandard(), request.getSubjects());
            String feeDescription = getFeeDescription(request.getStandard(), request.getSubjects());

            List<Fee> existingFees = feeRepository.findByStudentOrderByDueDateDesc(student);
            if (existingFees.isEmpty()) {
                Fee initialFee = Fee.builder()
                        .student(student)
                        .feeMonth(feeDescription)
                        .totalAmount(calculatedFee)
                        .paidAmount(0.0)
                        .pendingAmount(calculatedFee)
                        .dueDate(LocalDate.now().plusDays(15))
                        .status("PENDING")
                        .build();
                feeRepository.save(initialFee);
            } else {
                Fee current = existingFees.get(0);
                if (current.getPaidAmount() == 0.0) {
                    current.setFeeMonth(feeDescription);
                    current.setTotalAmount(calculatedFee);
                    current.setPendingAmount(calculatedFee);
                    feeRepository.save(current);
                }
            }
        }

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<EnrollmentRequest>> getMyRequests(@AuthenticationPrincipal User student) {
        return ResponseEntity.ok(repository.findByStudentId(student.getId()));
    }
}

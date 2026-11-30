package com.khotclasses.backend.controller;

import com.khotclasses.backend.dto.student.StudentDashboardData;
import com.khotclasses.backend.model.Fee;
import com.khotclasses.backend.model.StudentProfile;
import com.khotclasses.backend.model.User;
import com.khotclasses.backend.repository.AnnouncementRepository;
import com.khotclasses.backend.repository.FeeRepository;
import com.khotclasses.backend.repository.PaymentRepository;
import com.khotclasses.backend.repository.StudentProfileRepository;
import com.khotclasses.backend.repository.EnrollmentRequestRepository;
import com.khotclasses.backend.repository.MarkRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
public class StudentController {

    private final StudentProfileRepository profileRepository;
    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;
    private final AnnouncementRepository announcementRepository;
    private final EnrollmentRequestRepository enrollmentRepository;
    private final MarkRepository markRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<StudentDashboardData> getDashboardData(@AuthenticationPrincipal User student) {
        
        var enrollments = enrollmentRepository.findByStudentId(student.getId());
        var profile = profileRepository.findByUser(student).orElse(null);

        // Auto-initialize profile with assigned Student ID if not present
        if (profile == null) {
            String std = "8th Standard";
            String mob = "";
            String pName = "";
            String pContact = "";
            if (!enrollments.isEmpty()) {
                var firstEnrollment = enrollments.get(0);
                if (firstEnrollment.getStandard() != null && !firstEnrollment.getStandard().isBlank()) {
                    std = firstEnrollment.getStandard();
                }
                if (firstEnrollment.getMobileNumber() != null) mob = firstEnrollment.getMobileNumber();
                if (firstEnrollment.getParentName() != null) pName = firstEnrollment.getParentName();
                if (firstEnrollment.getParentContact() != null) pContact = firstEnrollment.getParentContact();
            }
            String generatedId = "KC-" + java.time.LocalDateTime.now().getYear() + "-" + String.format("%03d", student.getId());
            profile = StudentProfile.builder()
                    .user(student)
                    .studentId(generatedId)
                    .standard(std)
                    .division("Batch A")
                    .mobileNumber(mob)
                    .parentName(pName)
                    .parentContact(pContact)
                    .build();
            profile = profileRepository.save(profile);
        }

        var fees = feeRepository.findByStudentOrderByDueDateDesc(student);
        if (fees.isEmpty()) {
            String std = (profile != null && profile.getStandard() != null) ? profile.getStandard() : "8th Standard";
            double calculated = EnrollmentController.calculateFee(std, "Both");
            var initialFee = Fee.builder()
                    .student(student)
                    .feeMonth(std + " Tuition (Full)")
                    .totalAmount(calculated)
                    .paidAmount(0.0)
                    .pendingAmount(calculated)
                    .status("UNPAID")
                    .dueDate(java.time.LocalDate.now().plusDays(30))
                    .build();
            try {
                initialFee = feeRepository.save(initialFee);
                fees = List.of(initialFee);
            } catch (Exception ignored) {}
        }
        var payments = paymentRepository.findByStudentOrderByPaymentDateDesc(student);
        var marks = markRepository.findByStudentOrderByExamDateDesc(student);
        
        List<String> targetStandards = List.of("ALL");
        if (profile != null && profile.getStandard() != null) {
            targetStandards = List.of("ALL", profile.getStandard());
        }
        var announcements = announcementRepository.findByTargetStandardInOrderByPostedAtDesc(targetStandards);

        StudentDashboardData data = StudentDashboardData.builder()
                .profile(profile)
                .currentFee(fees.isEmpty() ? null : fees.get(0))
                .recentPayments(payments.size() > 5 ? payments.subList(0, 5) : payments)
                .announcements(announcements)
                .enrollmentRequests(enrollments)
                .marks(marks)
                .build();

        return ResponseEntity.ok(data);
    }

    @org.springframework.web.bind.annotation.PutMapping("/fee/update-subject-plan")
    public ResponseEntity<?> updateFeeSubjectPlan(
            @AuthenticationPrincipal User student,
            @org.springframework.web.bind.annotation.RequestBody java.util.Map<String, String> body
    ) {
        var fees = feeRepository.findByStudentOrderByDueDateDesc(student);
        if (fees.isEmpty()) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", "No fee record found to update."));
        }

        Fee currentFee = fees.get(0);
        String standard = body.getOrDefault("standard", "10th Standard");
        String subjects = body.getOrDefault("subjects", "Mathematics, Science");

        double calculatedFee = EnrollmentController.calculateFee(standard, subjects);
        String feeDescription = EnrollmentController.getFeeDescription(standard, subjects);

        currentFee.setFeeMonth(feeDescription);
        currentFee.setTotalAmount(calculatedFee);
        double paid = currentFee.getPaidAmount() != null ? currentFee.getPaidAmount() : 0.0;
        double newPending = Math.max(0.0, calculatedFee - paid);
        currentFee.setPendingAmount(newPending);
        if (newPending <= 0.0 && paid > 0.0) {
            currentFee.setStatus("PAID");
        } else if (paid > 0.0) {
            currentFee.setStatus("PARTIAL");
        } else {
            currentFee.setStatus("PENDING");
        }

        Fee updated = feeRepository.save(currentFee);
        return ResponseEntity.ok(updated);
    }
}

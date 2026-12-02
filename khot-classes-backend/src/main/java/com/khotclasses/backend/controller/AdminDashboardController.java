package com.khotclasses.backend.controller;

import com.khotclasses.backend.dto.admin.DashboardStatsResponse;
import com.khotclasses.backend.dto.admin.MonthlyCollection;
import com.khotclasses.backend.dto.admin.StandardDistribution;
import com.khotclasses.backend.model.Fee;
import com.khotclasses.backend.model.Payment;
import com.khotclasses.backend.model.Role;
import com.khotclasses.backend.model.StudentProfile;
import com.khotclasses.backend.model.Announcement;
import com.khotclasses.backend.model.User;
import com.khotclasses.backend.model.EnrollmentRequest;
import com.khotclasses.backend.model.ManualReceipt;
import com.khotclasses.backend.dto.admin.StudentRegistrationDto;
import com.khotclasses.backend.repository.FeeRepository;
import com.khotclasses.backend.repository.PaymentRepository;
import com.khotclasses.backend.repository.StudentProfileRepository;
import com.khotclasses.backend.repository.UserRepository;
import com.khotclasses.backend.repository.AnnouncementRepository;
import com.khotclasses.backend.repository.EnrollmentRequestRepository;
import com.khotclasses.backend.repository.MarkRepository;
import com.khotclasses.backend.repository.ManualReceiptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;
    private final AnnouncementRepository announcementRepository;
    private final EnrollmentRequestRepository enrollmentRepository;
    private final MarkRepository markRepository;
    private final ManualReceiptRepository manualReceiptRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/enrollments")
    public ResponseEntity<List<EnrollmentRequest>> getAllEnrollments() {
        return ResponseEntity.ok(enrollmentRepository.findAll());
    }

    public static double calculateFeeForEnrollment(String standard, String subjects) {
        double fullFee = 16000.0;
        if (standard != null) {
            String std = standard.toLowerCase();
            if (std.contains("8")) {
                fullFee = 9000.0;
            } else if (std.contains("9")) {
                fullFee = 16000.0;
            } else if (std.contains("10")) {
                fullFee = 16000.0;
            }
        }

        if (subjects == null || subjects.isBlank()) {
            return fullFee;
        }

        String subLower = subjects.toLowerCase();
        boolean hasMath = subLower.contains("math");
        boolean hasSci = subLower.contains("sci");

        if (hasMath && hasSci) {
            return fullFee; // Both subjects = 100% of course fee
        } else if (hasMath || hasSci) {
            return fullFee / 2.0; // Single subject = 50% (half) of course fee
        }

        return fullFee;
    }

    private String getFeeDescription(String standard, String subjects) {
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

    @PutMapping("/enrollments/{id}/status")
    public ResponseEntity<EnrollmentRequest> updateEnrollmentStatus(@org.springframework.web.bind.annotation.PathVariable Long id, @RequestBody Map<String, String> body) {
        var req = enrollmentRepository.findById(id).orElseThrow();
        String newStatus = body.get("status");
        req.setStatus(newStatus);
        
        // Generate Fee record dynamically when APPROVED
        if ("APPROVED".equals(newStatus)) {
            User student = req.getStudent();
            double calculatedFee = calculateFeeForEnrollment(req.getStandard(), req.getSubjects());
            String feeDescription = getFeeDescription(req.getStandard(), req.getSubjects());
            
            List<Fee> existingFees = feeRepository.findByStudentOrderByDueDateDesc(student);
            if (existingFees.isEmpty()) {
                Fee initialFee = Fee.builder()
                        .student(student)
                        .feeMonth(feeDescription)
                        .totalAmount(calculatedFee)
                        .paidAmount(0.0)
                        .pendingAmount(calculatedFee)
                        .dueDate(java.time.LocalDate.now().plusDays(7))
                        .status("PENDING")
                        .build();
                feeRepository.save(initialFee);
            } else {
                Fee currentFee = existingFees.get(0);
                if (currentFee.getPaidAmount() == 0.0) {
                    currentFee.setTotalAmount(calculatedFee);
                    currentFee.setPendingAmount(calculatedFee);
                    currentFee.setFeeMonth(feeDescription);
                    feeRepository.save(currentFee);
                }
            }
        }
        
        return ResponseEntity.ok(enrollmentRepository.save(req));
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsResponse> getStats() {
// ... existing getStats code ...
        long totalStudents = userRepository.findAll().stream().filter(u -> u.getRole() == Role.STUDENT).count();
        
        List<Fee> allFees = feeRepository.findAll();
        long paidStudents = allFees.stream().filter(f -> "PAID".equals(f.getStatus())).map(f -> f.getStudent().getId()).distinct().count();
        long unpaidStudents = allFees.stream().filter(f -> !"PAID".equals(f.getStatus())).map(f -> f.getStudent().getId()).distinct().count();
        
        double totalFeesCollected = allFees.stream().mapToDouble(Fee::getPaidAmount).sum();
        double pendingAmount = allFees.stream().mapToDouble(Fee::getPendingAmount).sum();
        
        List<Payment> allPayments = paymentRepository.findAll();
        
        // Dynamic Current Month Collection
        java.time.YearMonth currentYm = java.time.YearMonth.now();
        double currentMonthCollection = allPayments.stream()
                .filter(p -> "SUCCESS".equals(p.getStatus()) && p.getPaymentDate() != null)
                .filter(p -> java.time.YearMonth.from(p.getPaymentDate()).equals(currentYm))
                .mapToDouble(Payment::getAmount)
                .sum();

        // Dynamic Monthly Revenue Collection Trends (Past 4 months)
        List<MonthlyCollection> collectionTrends = new java.util.ArrayList<>();
        for (int i = 3; i >= 0; i--) {
            java.time.YearMonth ym = currentYm.minusMonths(i);
            String monthName = ym.getMonth().getDisplayName(java.time.format.TextStyle.SHORT, java.util.Locale.ENGLISH);
            
            double sumForMonth = (totalStudents > 0)
                    ? allPayments.stream()
                            .filter(p -> "SUCCESS".equals(p.getStatus()) && p.getPaymentDate() != null)
                            .filter(p -> java.time.YearMonth.from(p.getPaymentDate()).equals(ym))
                            .mapToDouble(Payment::getAmount)
                            .sum()
                    : 0.0;
            
            collectionTrends.add(new MonthlyCollection(monthName, sumForMonth));
        }

        List<StudentProfile> profiles = profileRepository.findAll();
        List<String> totalStudentNames = profiles.stream().map(p -> p.getUser().getName()).collect(Collectors.toList());
        List<String> paidStudentNames = allFees.stream().filter(f -> "PAID".equals(f.getStatus())).map(f -> f.getStudent().getName()).distinct().collect(Collectors.toList());
        List<String> unpaidStudentNames = allFees.stream().filter(f -> !"PAID".equals(f.getStatus())).map(f -> f.getStudent().getName()).distinct().collect(Collectors.toList());

        Map<String, Long> dist = profiles.stream().collect(Collectors.groupingBy(StudentProfile::getStandard, Collectors.counting()));
        
        List<StandardDistribution> standardDistribution = dist.entrySet().stream()
                .map(e -> new StandardDistribution(e.getKey(), e.getValue()))
                .collect(Collectors.toList());
                
        // Ensure some fallback if empty
        if (standardDistribution.isEmpty()) {
            standardDistribution = List.of(
                new StandardDistribution("8th Standard", 0),
                new StandardDistribution("9th Standard", 0),
                new StandardDistribution("10th Standard", 0)
            );
        }

        DashboardStatsResponse stats = DashboardStatsResponse.builder()
                .totalStudents(totalStudents)
                .paidStudents(paidStudents)
                .unpaidStudents(unpaidStudents)
                .totalFeesCollected(totalFeesCollected)
                .currentMonthCollection(currentMonthCollection)
                .pendingAmount(pendingAmount)
                .totalStudentNames(totalStudentNames)
                .paidStudentNames(paidStudentNames)
                .unpaidStudentNames(unpaidStudentNames)
                .collectionTrends(collectionTrends)
                .standardDistribution(standardDistribution)
                .recentPayments(allPayments.size() > 5 ? allPayments.subList(0, 5) : allPayments)
                .build();

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/payments")
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(paymentRepository.findAll());
    }

    @PutMapping("/payments/{id}/approve")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> approvePayment(@org.springframework.web.bind.annotation.PathVariable Long id) {
        Payment payment = paymentRepository.findById(id).orElse(null);
        if (payment == null) return ResponseEntity.badRequest().body(Map.of("message", "Payment record not found."));

        if ("SUCCESS".equalsIgnoreCase(payment.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Payment is already approved."));
        }

        payment.setStatus("SUCCESS");
        paymentRepository.save(payment);

        // Update student fee balance
        Fee fee = payment.getFee();
        if (fee != null) {
            fee.setPaidAmount(fee.getPaidAmount() + payment.getAmount());
            fee.setPendingAmount(Math.max(0.0, fee.getPendingAmount() - payment.getAmount()));
            if (fee.getPendingAmount() <= 0.0) {
                fee.setStatus("PAID");
            } else {
                fee.setStatus("PARTIAL");
            }
            feeRepository.save(fee);
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Payment approved and verified successfully! Dues updated.",
                "payment", payment
        ));
    }

    @PutMapping("/payments/{id}/reject")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> rejectPayment(@org.springframework.web.bind.annotation.PathVariable Long id) {
        Payment payment = paymentRepository.findById(id).orElse(null);
        if (payment == null) return ResponseEntity.badRequest().body(Map.of("message", "Payment record not found."));

        payment.setStatus("REJECTED");
        paymentRepository.save(payment);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Payment has been rejected."
        ));
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/payments/{id}")
    public ResponseEntity<String> deletePayment(@org.springframework.web.bind.annotation.PathVariable Long id) {
        paymentRepository.deleteById(id);
        return ResponseEntity.ok("Payment deleted");
    }

    @GetMapping("/students/fee-summary")
    public ResponseEntity<?> getStudentsFeeSummary() {
        // Find all student users to ensure every registered student is listed
        List<User> studentUsers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.STUDENT)
                .collect(Collectors.toList());

        List<Map<String, Object>> result = new java.util.ArrayList<>();

        for (User u : studentUsers) {
            StudentProfile profile = profileRepository.findByUser(u).orElse(null);
            List<Fee> fees = feeRepository.findByStudentOrderByDueDateDesc(u);
            Fee f = fees.isEmpty() ? null : fees.get(0);

            // Auto-create initial fee record if student has none yet
            if (f == null) {
                String std = (profile != null && profile.getStandard() != null && !profile.getStandard().isBlank()) 
                        ? profile.getStandard() : "9th Standard";
                double total = calculateFeeForEnrollment(std, "Both");
                f = Fee.builder()
                        .student(u)
                        .feeMonth(std + " Tuition (Full)")
                        .totalAmount(total)
                        .paidAmount(0.0)
                        .pendingAmount(total)
                        .status("UNPAID")
                        .dueDate(java.time.LocalDate.now().plusDays(30))
                        .build();
                try {
                    f = feeRepository.save(f);
                } catch (Exception ex) {
                    // Fallback to in-memory object if save fails
                }
            }

            Map<String, Object> map = new java.util.HashMap<>();
            map.put("userId", u.getId());
            map.put("name", (u.getName() != null && !u.getName().isBlank()) ? u.getName() : u.getEmail());
            map.put("email", u.getEmail());
            map.put("studentId", (profile != null && profile.getStudentId() != null) ? profile.getStudentId() : "KC-2026-" + String.format("%03d", u.getId()));
            map.put("standard", (profile != null && profile.getStandard() != null) ? profile.getStandard() : "Standard Tuition");
            map.put("division", (profile != null && profile.getDivision() != null) ? profile.getDivision() : "Batch A");
            map.put("totalFee", f != null ? f.getTotalAmount() : 16000.0);
            map.put("paidAmount", f != null ? f.getPaidAmount() : 0.0);
            map.put("pendingAmount", f != null ? f.getPendingAmount() : 16000.0);
            map.put("status", f != null ? f.getStatus() : "UNPAID");
            map.put("feeMonth", f != null ? f.getFeeMonth() : "Tuition Fee");
            result.add(map);
        }

        return ResponseEntity.ok(result);
    }

    @PostMapping("/payments/cash")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> recordCashPayment(@RequestBody Map<String, Object> payload) {
        try {
            if (payload.get("userId") == null || payload.get("amount") == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Student and amount are required."));
            }

            Long userId = Long.valueOf(payload.get("userId").toString());
            Double amount = Double.valueOf(payload.get("amount").toString());
            String remarks = payload.get("remarks") != null ? payload.get("remarks").toString().trim() : "";

            if (amount <= 0) {
                return ResponseEntity.badRequest().body(Map.of("message", "Payment amount must be greater than zero."));
            }

            User student = userRepository.findById(userId).orElse(null);
            if (student == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Student user not found."));
            }

            List<Fee> fees = feeRepository.findByStudentOrderByDueDateDesc(student);
            Fee currentFee;
            if (fees.isEmpty()) {
                StudentProfile profile = profileRepository.findByUser(student).orElse(null);
                String std = (profile != null && profile.getStandard() != null && !profile.getStandard().isBlank()) 
                        ? profile.getStandard() : "9th Standard";
                double total = calculateFeeForEnrollment(std, "Both");
                currentFee = Fee.builder()
                        .student(student)
                        .feeMonth(std + " Tuition (Full)")
                        .totalAmount(total)
                        .paidAmount(0.0)
                        .pendingAmount(total)
                        .status("UNPAID")
                        .dueDate(java.time.LocalDate.now().plusDays(30))
                        .build();
                currentFee = feeRepository.save(currentFee);
            } else {
                currentFee = fees.get(0);
            }
            if (amount > currentFee.getPendingAmount()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Cash amount (₹" + amount + ") exceeds pending dues of ₹" + currentFee.getPendingAmount()));
            }

            String transactionId = "KC-CASH-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 9000 + 1000);
            String paymentMode = "Cash (Office Desk)";
            if (!remarks.isBlank()) {
                paymentMode += " [" + remarks + "]";
            }

            Payment payment = Payment.builder()
                    .student(student)
                    .fee(currentFee)
                    .transactionId(transactionId)
                    .paymentMode(paymentMode)
                    .monthFor(currentFee.getFeeMonth())
                    .amount(amount)
                    .paymentDate(LocalDateTime.now())
                    .status("SUCCESS")
                    .receiptUrl("/receipt/" + transactionId)
                    .build();
            payment = paymentRepository.save(payment);

            // Update Fee balance
            currentFee.setPaidAmount(currentFee.getPaidAmount() + amount);
            currentFee.setPendingAmount(Math.max(0.0, currentFee.getPendingAmount() - amount));
            if (currentFee.getPendingAmount() <= 0.0) {
                currentFee.setStatus("PAID");
            } else {
                currentFee.setStatus("PARTIAL");
            }
            feeRepository.save(currentFee);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Cash payment of ₹" + amount + " successfully recorded for " + student.getName(),
                    "payment", payment,
                    "remainingDue", currentFee.getPendingAmount()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error recording cash payment: " + e.getMessage()));
        }
    }

    @GetMapping("/announcements")
    public ResponseEntity<List<Announcement>> getAllAnnouncements() {
        return ResponseEntity.ok(announcementRepository.findAll());
    }

    @PostMapping("/announcements")
    public ResponseEntity<Announcement> createAnnouncement(@RequestBody Announcement announcement) {
        announcement.setPostedAt(LocalDateTime.now());
        return ResponseEntity.ok(announcementRepository.save(announcement));
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/announcements/{id}")
    public ResponseEntity<String> deleteAnnouncement(@org.springframework.web.bind.annotation.PathVariable Long id) {
        announcementRepository.deleteById(id);
        return ResponseEntity.ok("Announcement deleted");
    }

    @GetMapping("/students")
    public ResponseEntity<List<StudentProfile>> getAllStudents() {
        return ResponseEntity.ok(profileRepository.findAll());
    }

    @PostMapping("/students")
    public ResponseEntity<String> addStudent(@RequestBody StudentRegistrationDto dto) {
        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already exists!");
        }

        User user = new User();
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole(Role.STUDENT);
        user = userRepository.save(user);

        StudentProfile profile = new StudentProfile();
        profile.setUser(user);
        profile.setStudentId("KC-" + LocalDateTime.now().getYear() + "-" + String.format("%03d", user.getId()));
        profile.setStandard(dto.getStandard());
        profile.setDivision(dto.getDivision());
        profile.setMobileNumber(dto.getMobileNumber());
        profile.setParentName(dto.getParentName());
        profile.setParentContact(dto.getParentContact());
        profileRepository.save(profile);

        return ResponseEntity.ok("Student added successfully!");
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/students/{id}")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<String> deleteStudent(@org.springframework.web.bind.annotation.PathVariable Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");
        
        // Comprehensive Cascade Deletion of all student records:
        // 1. Delete Payments
        var payments = paymentRepository.findAll().stream()
                .filter(p -> p.getStudent() != null && p.getStudent().getId().equals(id))
                .collect(Collectors.toList());
        paymentRepository.deleteAll(payments);

        // 2. Delete Fees
        var fees = feeRepository.findAll().stream()
                .filter(f -> f.getStudent() != null && f.getStudent().getId().equals(id))
                .collect(Collectors.toList());
        feeRepository.deleteAll(fees);

        // 3. Delete Exam Marks
        var marks = markRepository.findAll().stream()
                .filter(m -> m.getStudent() != null && m.getStudent().getId().equals(id))
                .collect(Collectors.toList());
        markRepository.deleteAll(marks);

        // 4. Delete Enrollment Applications
        var enrollments = enrollmentRepository.findAll().stream()
                .filter(e -> e.getStudent() != null && e.getStudent().getId().equals(id))
                .collect(Collectors.toList());
        enrollmentRepository.deleteAll(enrollments);

        // 5. Delete Student Profile
        profileRepository.findAll().stream()
                .filter(p -> p.getUser() != null && p.getUser().getId().equals(id))
                .findFirst()
                .ifPresent(profileRepository::delete);
        
        // 6. Delete User account
        userRepository.delete(user);
        
        return ResponseEntity.ok("Student deleted");
    }

    // =========================================================================
    // MANUAL RECEIPTS FOR 5TH, 6TH & 7TH STANDARD STUDENTS
    // =========================================================================
    @GetMapping("/manual-receipts")
    public ResponseEntity<List<ManualReceipt>> getAllManualReceipts() {
        return ResponseEntity.ok(manualReceiptRepository.findAllByOrderByPaymentDateDesc());
    }

    @PostMapping("/manual-receipts")
    public ResponseEntity<?> createManualReceipt(@RequestBody Map<String, Object> payload) {
        try {
            String studentName = payload.get("studentName") != null ? payload.get("studentName").toString().trim() : "";
            String standard = payload.get("standard") != null ? payload.get("standard").toString().trim() : "";
            String paymentModeRaw = payload.get("paymentMode") != null ? payload.get("paymentMode").toString().trim() : "CASH";
            String customTxn = payload.get("transactionId") != null ? payload.get("transactionId").toString().trim() : "";
            String feeDescription = payload.get("feeDescription") != null ? payload.get("feeDescription").toString().trim() : "";

            if (studentName.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Student name is required."));
            }
            if (standard.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Standard is required."));
            }
            if (payload.get("amount") == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Fee amount is required."));
            }

            Double amount = Double.valueOf(payload.get("amount").toString());
            if (amount <= 0) {
                return ResponseEntity.badRequest().body(Map.of("message", "Amount must be greater than zero."));
            }

            boolean isCash = paymentModeRaw.toLowerCase().contains("cash");
            String paymentMode = isCash ? "Cash (Office Desk)" : "Online / UPI";
            String prefix = isCash ? "KC-CASH-" : "KC-UPI-";
            String transactionId = !customTxn.isEmpty()
                    ? customTxn
                    : prefix + System.currentTimeMillis() + "-" + (int)(Math.random() * 9000 + 1000);

            if (feeDescription.isEmpty()) {
                feeDescription = standard + " Tuition Fee";
            }

            ManualReceipt receipt = ManualReceipt.builder()
                    .studentName(studentName)
                    .standard(standard)
                    .paymentMode(paymentMode)
                    .transactionId(transactionId)
                    .feeDescription(feeDescription)
                    .amount(amount)
                    .paymentDate(LocalDateTime.now())
                    .build();
            receipt = manualReceiptRepository.save(receipt);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Receipt generated successfully for " + studentName,
                    "receipt", receipt
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Failed to create receipt: " + e.getMessage()));
        }
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/manual-receipts/{id}")
    public ResponseEntity<?> deleteManualReceipt(@org.springframework.web.bind.annotation.PathVariable Long id) {
        if (!manualReceiptRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Receipt not found."));
        }
        manualReceiptRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Receipt deleted."));
    }
}

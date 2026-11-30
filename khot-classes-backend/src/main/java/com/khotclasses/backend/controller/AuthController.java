package com.khotclasses.backend.controller;

import com.khotclasses.backend.dto.AuthRequest;
import com.khotclasses.backend.dto.AuthResponse;
import com.khotclasses.backend.dto.RegisterRequest;
import com.khotclasses.backend.model.Fee;
import com.khotclasses.backend.model.Role;
import com.khotclasses.backend.model.StudentProfile;
import com.khotclasses.backend.model.User;
import com.khotclasses.backend.repository.FeeRepository;
import com.khotclasses.backend.repository.StudentProfileRepository;
import com.khotclasses.backend.repository.UserRepository;
import com.khotclasses.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final StudentProfileRepository studentProfileRepository;
    private final FeeRepository feeRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (request == null || request.getEmail() == null || request.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email address is required"));
        }
        if (request.getPassword() == null || request.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 6 characters long"));
        }

        String cleanEmail = request.getEmail().trim().toLowerCase();
        if (repository.findByEmail(cleanEmail).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "An account with this email already exists. Please log in instead."));
        }

        Role role = request.getRole() != null ? request.getRole() : Role.STUDENT;

        var user = User.builder()
                .name(request.getName() != null && !request.getName().isBlank() ? request.getName().trim() : "Student")
                .email(cleanEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();
        user = repository.save(user);

        // If registered as STUDENT, initialize their student profile with the chosen standard
        if (role == Role.STUDENT) {
            String selectedStandard = (request.getStandard() != null && !request.getStandard().isBlank()) 
                    ? request.getStandard().trim() 
                    : "8th Standard";

            String studentId = "KC-" + java.time.LocalDateTime.now().getYear() + "-" + String.format("%03d", user.getId());
            var profile = StudentProfile.builder()
                    .user(user)
                    .studentId(studentId)
                    .standard(selectedStandard)
                    .division("Batch A")
                    .mobileNumber("")
                    .parentName("")
                    .parentContact("")
                    .build();
            studentProfileRepository.save(profile);

            double feeAmount = EnrollmentController.calculateFee(selectedStandard, "Both");
            var fee = Fee.builder()
                    .student(user)
                    .feeMonth(selectedStandard + " Tuition (Full)")
                    .totalAmount(feeAmount)
                    .paidAmount(0.0)
                    .pendingAmount(feeAmount)
                    .status("UNPAID")
                    .dueDate(java.time.LocalDate.now().plusDays(30))
                    .build();
            feeRepository.save(fee);
        }

        var jwtToken = jwtService.generateToken(user);
        return ResponseEntity.ok(AuthResponse.builder()
                .token(jwtToken)
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        String cleanEmail = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        try {
            System.out.println("Attempting login for: " + cleanEmail);
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            cleanEmail,
                            request.getPassword()
                    )
            );
            System.out.println("Authentication successful for: " + cleanEmail);
        } catch (AuthenticationException e) {
            System.err.println("Authentication failed for " + cleanEmail + ": " + e.getClass().getName() + " - " + e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid email or password"));
        }

        var user = repository.findByEmail(cleanEmail)
                .orElseThrow();
        
        var jwtToken = jwtService.generateToken(user);
        return ResponseEntity.ok(AuthResponse.builder()
                .token(jwtToken)
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build());
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String newPassword = request.get("newPassword");

        if (email == null || email.isBlank() || newPassword == null || newPassword.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and new password are required"));
        }

        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 6 characters long"));
        }

        String cleanEmail = email.trim().toLowerCase();
        var userOpt = repository.findByEmail(cleanEmail);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "No account registered with email: " + email));
        }

        var user = userOpt.get();
        user.setPassword(passwordEncoder.encode(newPassword));
        repository.save(user);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Password has been reset successfully! You can now log in with your new password."
        ));
    }
}

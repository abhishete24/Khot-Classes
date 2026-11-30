package com.khotclasses.backend;

import com.khotclasses.backend.model.Role;
import com.khotclasses.backend.model.User;
import com.khotclasses.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final com.khotclasses.backend.repository.StudentProfileRepository studentProfileRepository;
    private final com.khotclasses.backend.repository.FeeRepository feeRepository;
    private final com.khotclasses.backend.repository.PaymentRepository paymentRepository;
    private final com.khotclasses.backend.repository.AnnouncementRepository announcementRepository;

    @Override
    public void run(String... args) throws Exception {
        System.out.println(">>> [DataLoader] Checking Super Admin in Supabase...");

        // 1. Super Admin Account
        User admin = userRepository.findByEmail("admin@khotclasses.com").orElseGet(() -> {
            return User.builder()
                    .name("Super Admin")
                    .email("admin@khotclasses.com")
                    .role(Role.ADMIN)
                    .build();
        });
        admin.setPassword(passwordEncoder.encode("admin123"));
        userRepository.save(admin);
        System.out.println(">>> [DataLoader] admin@khotclasses.com verified and ready for production.");
        System.out.println(">>> [DataLoader] Production Database Clean & Ready!");
    }
}

package com.khotclasses.backend.repository;

import com.khotclasses.backend.model.Payment;
import com.khotclasses.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByStudentOrderByPaymentDateDesc(User student);
    Optional<Payment> findByTransactionId(String transactionId);
}

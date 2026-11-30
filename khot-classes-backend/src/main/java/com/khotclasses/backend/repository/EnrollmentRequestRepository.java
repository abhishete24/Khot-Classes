package com.khotclasses.backend.repository;

import com.khotclasses.backend.model.EnrollmentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnrollmentRequestRepository extends JpaRepository<EnrollmentRequest, Long> {
    List<EnrollmentRequest> findByStudentId(Long studentId);
}

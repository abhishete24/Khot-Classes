package com.khotclasses.backend.repository;

import com.khotclasses.backend.model.Fee;
import com.khotclasses.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FeeRepository extends JpaRepository<Fee, Long> {
    List<Fee> findByStudentOrderByDueDateDesc(User student);
}

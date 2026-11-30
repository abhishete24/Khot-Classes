package com.khotclasses.backend.repository;

import com.khotclasses.backend.model.Mark;
import com.khotclasses.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MarkRepository extends JpaRepository<Mark, Long> {
    List<Mark> findByStudentOrderByExamDateDesc(User student);
}

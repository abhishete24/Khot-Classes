package com.khotclasses.backend.controller;

import com.khotclasses.backend.dto.admin.BulkMarksRequest;
import com.khotclasses.backend.dto.admin.SingleMarkRequest;
import com.khotclasses.backend.model.Mark;
import com.khotclasses.backend.model.User;
import com.khotclasses.backend.repository.MarkRepository;
import com.khotclasses.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/admin/marks")
@RequiredArgsConstructor
public class AdminMarksController {

    private final MarkRepository markRepository;
    private final UserRepository userRepository;

    @PostMapping("/bulk")
    public ResponseEntity<String> bulkUploadMarks(@RequestBody BulkMarksRequest request) {
        LocalDate date = LocalDate.parse(request.getExamDate());
        List<Mark> marksToSave = new ArrayList<>();

        for (BulkMarksRequest.StudentMarkDTO sm : request.getMarks()) {
            if (sm.getMarksObtained() != null) {
                User student = userRepository.findById(sm.getStudentId()).orElse(null);
                if (student != null) {
                    Mark m = Mark.builder()
                            .student(student)
                            .examName(request.getExamName())
                            .subject(request.getSubject())
                            .totalMarks(request.getTotalMarks())
                            .examDate(date)
                            .marksObtained(sm.getMarksObtained())
                            .build();
                    marksToSave.add(m);
                }
            }
        }
        markRepository.saveAll(marksToSave);
        return ResponseEntity.ok("Marks for " + marksToSave.size() + " students uploaded successfully!");
    }

    @PostMapping("/single")
    public ResponseEntity<?> addSingleMark(@RequestBody SingleMarkRequest request) {
        if (request.getStudentId() == null) {
            return ResponseEntity.badRequest().body("Student ID is required");
        }
        User student = userRepository.findById(request.getStudentId()).orElse(null);
        if (student == null) {
            return ResponseEntity.badRequest().body("Student not found");
        }
        LocalDate date = LocalDate.parse(request.getExamDate());
        Mark mark = Mark.builder()
                .student(student)
                .examName(request.getExamName())
                .subject(request.getSubject())
                .totalMarks(request.getTotalMarks())
                .examDate(date)
                .marksObtained(request.getMarksObtained())
                .build();
        markRepository.save(mark);
        return ResponseEntity.ok("Mark for " + student.getName() + " saved successfully!");
    }

    @GetMapping
    public ResponseEntity<List<Mark>> getAllMarks() {
        return ResponseEntity.ok(markRepository.findAll(Sort.by(Sort.Direction.DESC, "id")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteMark(@PathVariable Long id) {
        markRepository.deleteById(id);
        return ResponseEntity.ok("Mark deleted successfully");
    }
}

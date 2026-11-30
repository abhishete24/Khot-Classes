package com.khotclasses.backend.dto.admin;

import lombok.Data;
import java.util.List;

@Data
public class BulkMarksRequest {
    private String examName;
    private String subject;
    private Double totalMarks;
    private String examDate;
    private List<StudentMarkDTO> marks;

    @Data
    public static class StudentMarkDTO {
        private Long studentId;
        private Double marksObtained;
    }
}

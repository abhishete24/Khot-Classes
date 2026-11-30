package com.khotclasses.backend.dto.admin;

import lombok.Data;

@Data
public class SingleMarkRequest {
    private Long studentId;
    private String examName;
    private String subject;
    private Double marksObtained;
    private Double totalMarks;
    private String examDate;
}

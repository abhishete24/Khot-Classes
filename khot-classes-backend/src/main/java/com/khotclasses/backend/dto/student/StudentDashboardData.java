package com.khotclasses.backend.dto.student;

import com.khotclasses.backend.model.Announcement;
import com.khotclasses.backend.model.Fee;
import com.khotclasses.backend.model.Payment;
import com.khotclasses.backend.model.StudentProfile;
import com.khotclasses.backend.model.EnrollmentRequest;
import com.khotclasses.backend.model.Mark;
import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class StudentDashboardData {
    private StudentProfile profile;
    private Fee currentFee;
    private List<Payment> recentPayments;
    private List<Announcement> announcements;
    private List<EnrollmentRequest> enrollmentRequests;
    private List<Mark> marks;
}

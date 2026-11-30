package com.khotclasses.backend.dto.admin;

import lombok.Builder;
import lombok.Data;
import java.util.List;
import com.khotclasses.backend.model.Payment;

@Data
@Builder
public class DashboardStatsResponse {
    private long totalStudents;
    private long paidStudents;
    private long unpaidStudents;
    private double totalFeesCollected;
    private double currentMonthCollection;
    private double pendingAmount;

    private List<String> totalStudentNames;
    private List<String> paidStudentNames;
    private List<String> unpaidStudentNames;

    private List<MonthlyCollection> collectionTrends;
    private List<StandardDistribution> standardDistribution;
    private List<Payment> recentPayments;
}

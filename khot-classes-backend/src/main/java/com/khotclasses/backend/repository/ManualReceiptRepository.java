package com.khotclasses.backend.repository;

import com.khotclasses.backend.model.ManualReceipt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ManualReceiptRepository extends JpaRepository<ManualReceipt, Long> {
    List<ManualReceipt> findAllByOrderByPaymentDateDesc();
}

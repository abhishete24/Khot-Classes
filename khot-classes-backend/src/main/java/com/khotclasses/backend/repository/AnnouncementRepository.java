package com.khotclasses.backend.repository;

import com.khotclasses.backend.model.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findByTargetStandardInOrderByPostedAtDesc(List<String> targets);
}

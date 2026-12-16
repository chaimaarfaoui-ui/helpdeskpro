package com.helpdeskpro.repository;

import com.helpdeskpro.entity.TicketHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketHistoryRepository extends JpaRepository<TicketHistory, Long> {
    List<TicketHistory> findByTicketIdOrderByCreatedAtDesc(Long ticketId);
    List<TicketHistory> findTop10ByOrderByCreatedAtDesc();
    List<TicketHistory> findTop10ByTicket_CreatedBy_IdOrderByCreatedAtDesc(Long userId);
}

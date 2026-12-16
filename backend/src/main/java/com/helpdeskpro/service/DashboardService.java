package com.helpdeskpro.service;

import com.helpdeskpro.dto.Dtos.DashboardDto;
import com.helpdeskpro.dto.Dtos.HistoryDto;
import com.helpdeskpro.dto.Dtos.WorkloadItem;
import com.helpdeskpro.entity.TicketHistory;
import com.helpdeskpro.entity.User;
import com.helpdeskpro.enums.Priority;
import com.helpdeskpro.enums.Role;
import com.helpdeskpro.enums.TicketStatus;
import com.helpdeskpro.mapper.TicketMapper;
import com.helpdeskpro.repository.TicketHistoryRepository;
import com.helpdeskpro.repository.TicketRepository;
import com.helpdeskpro.repository.UserRepository;
import com.helpdeskpro.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final TicketRepository tickets;
    private final TicketHistoryRepository histories;
    private final UserRepository users;
    private final CurrentUserService currentUserService;
    private final TicketMapper mapper;

    /** Employees see statistics about their own tickets only; staff see everything. */
    @Transactional(readOnly = true)
    public DashboardDto get() {
        User me = currentUserService.get();
        boolean employee = me.getRole() == Role.EMPLOYEE;
        Long scope = employee ? me.getId() : null;

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (TicketStatus s : TicketStatus.values()) {
            byStatus.put(s.name(), tickets.count(TicketSpecs.filter(null, s, null, null, null, scope)));
        }
        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (Priority p : Priority.values()) {
            byPriority.put(p.name(), tickets.count(TicketSpecs.filter(null, null, p, null, null, scope)));
        }
        long total = byStatus.values().stream().mapToLong(Long::longValue).sum();

        List<WorkloadItem> workload = List.of();
        if (!employee) {
            Map<Long, Long> counts = new HashMap<>();
            for (Object[] row : tickets.workload(List.of(TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS))) {
                counts.put((Long) row[0], (Long) row[1]);
            }
            workload = users.findByRoleAndActiveTrueOrderByFullName(Role.TECHNICIAN).stream()
                    .map(t -> new WorkloadItem(t.getId(), t.getFullName(), counts.getOrDefault(t.getId(), 0L)))
                    .toList();
        }

        List<TicketHistory> recent = employee
                ? histories.findTop10ByTicket_CreatedBy_IdOrderByCreatedAtDesc(me.getId())
                : histories.findTop10ByOrderByCreatedAtDesc();
        List<HistoryDto> activity = recent.stream().map(mapper::history).toList();

        return new DashboardDto(total, byStatus.get("OPEN"), byStatus.get("IN_PROGRESS"),
                byStatus.get("RESOLVED"), byPriority, byStatus, workload, activity);
    }
}

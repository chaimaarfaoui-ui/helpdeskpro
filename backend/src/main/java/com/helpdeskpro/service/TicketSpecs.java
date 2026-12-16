package com.helpdeskpro.service;

import com.helpdeskpro.entity.Ticket;
import com.helpdeskpro.enums.Priority;
import com.helpdeskpro.enums.TicketStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/** Dynamic search/filter criteria for tickets. Any null argument is ignored. */
public final class TicketSpecs {
    private TicketSpecs() {}

    public static Specification<Ticket> filter(String q, TicketStatus status, Priority priority,
                                               Long categoryId, Long assignedToId, Long createdById) {
        return (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String like = "%" + q.trim().toLowerCase() + "%";
                ps.add(cb.or(
                        cb.like(cb.lower(root.<String>get("title")), like),
                        cb.like(cb.lower(root.<String>get("description")), like)));
            }
            if (status != null) ps.add(cb.equal(root.get("status"), status));
            if (priority != null) ps.add(cb.equal(root.get("priority"), priority));
            if (categoryId != null) ps.add(cb.equal(root.get("category").get("id"), categoryId));
            if (assignedToId != null) ps.add(cb.equal(root.get("assignedTo").get("id"), assignedToId));
            if (createdById != null) ps.add(cb.equal(root.get("createdBy").get("id"), createdById));
            return cb.and(ps.toArray(new Predicate[0]));
        };
    }
}

package com.helpdeskpro.repository;

import com.helpdeskpro.entity.Ticket;
import com.helpdeskpro.enums.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long>, JpaSpecificationExecutor<Ticket> {

    @Override
    @EntityGraph(attributePaths = {"category", "createdBy", "assignedTo"})
    Page<Ticket> findAll(Specification<Ticket> spec, Pageable pageable);

    /** Returns rows of [technicianId, activeTicketCount]. */
    @Query("select u.id, count(t) from Ticket t join t.assignedTo u " +
           "where t.status in :statuses group by u.id")
    List<Object[]> workload(@Param("statuses") Collection<TicketStatus> statuses);
}

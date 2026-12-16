package com.helpdeskpro.service;

import com.helpdeskpro.dto.Dtos.*;
import com.helpdeskpro.entity.*;
import com.helpdeskpro.enums.Priority;
import com.helpdeskpro.enums.Role;
import com.helpdeskpro.enums.TicketStatus;
import com.helpdeskpro.exception.BusinessException;
import com.helpdeskpro.exception.ResourceNotFoundException;
import com.helpdeskpro.mapper.TicketMapper;
import com.helpdeskpro.repository.*;
import com.helpdeskpro.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Ticket business rules.
 *  - EMPLOYEE: sees/edits only own tickets (edit/delete only while OPEN), may close own RESOLVED tickets.
 *  - TECHNICIAN: sees all, self-assigns, edits and changes status of tickets assigned to them.
 *  - ADMIN: everything.
 */
@Service
@RequiredArgsConstructor
public class TicketService {
    private final TicketRepository tickets;
    private final CategoryRepository categories;
    private final UserRepository users;
    private final TicketCommentRepository comments;
    private final TicketHistoryRepository histories;
    private final CurrentUserService currentUserService;
    private final TicketMapper mapper;

    @Transactional(readOnly = true)
    public PageResponse<TicketDto> search(String q, TicketStatus status, Priority priority, Long categoryId,
                                          Long assignedToId, Pageable pageable) {
        User me = currentUserService.get();
        Long scope = me.getRole() == Role.EMPLOYEE ? me.getId() : null;
        Page<Ticket> page = tickets.findAll(
                TicketSpecs.filter(q, status, priority, categoryId, assignedToId, scope), pageable);
        return new PageResponse<>(page.getContent().stream().map(mapper::ticket).toList(),
                page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }

    @Transactional(readOnly = true)
    public TicketDto get(Long id) {
        User me = currentUserService.get();
        Ticket t = find(id);
        assertCanView(me, t);
        return mapper.ticket(t);
    }

    @Transactional
    public TicketDto create(TicketRequest req) {
        User me = currentUserService.get();
        Category category = findCategory(req.categoryId());
        Ticket t = new Ticket();
        t.setTitle(req.title().trim());
        t.setDescription(req.description().trim());
        t.setPriority(req.priority());
        t.setCategory(category);
        t.setStatus(TicketStatus.OPEN);
        t.setCreatedBy(me);
        Ticket saved = tickets.save(t);
        log(saved, me, "CREATED", "Ticket created with priority " + saved.getPriority());
        return mapper.ticket(saved);
    }

    @Transactional
    public TicketDto update(Long id, TicketRequest req) {
        User me = currentUserService.get();
        Ticket t = find(id);
        boolean allowed = me.getRole() == Role.ADMIN
                || (me.getRole() == Role.EMPLOYEE && isOwner(me, t) && t.getStatus() == TicketStatus.OPEN)
                || (me.getRole() == Role.TECHNICIAN && isAssignedTo(me, t));
        if (!allowed) throw new AccessDeniedException("You cannot edit this ticket");
        t.setTitle(req.title().trim());
        t.setDescription(req.description().trim());
        t.setPriority(req.priority());
        t.setCategory(findCategory(req.categoryId()));
        log(t, me, "UPDATED", "Ticket details updated");
        return mapper.ticket(t);
    }

    @Transactional
    public void delete(Long id) {
        User me = currentUserService.get();
        Ticket t = find(id);
        boolean allowed = me.getRole() == Role.ADMIN
                || (me.getRole() == Role.EMPLOYEE && isOwner(me, t) && t.getStatus() == TicketStatus.OPEN);
        if (!allowed) throw new AccessDeniedException("You cannot delete this ticket");
        tickets.delete(t);
    }

    @Transactional
    public TicketDto assign(Long id, AssignRequest req) {
        User me = currentUserService.get();
        if (me.getRole() == Role.EMPLOYEE) {
            throw new AccessDeniedException("Employees cannot assign tickets");
        }
        if (me.getRole() == Role.TECHNICIAN && !req.technicianId().equals(me.getId())) {
            throw new AccessDeniedException("Technicians can only assign tickets to themselves");
        }
        Ticket t = find(id);
        if (t.getStatus() == TicketStatus.RESOLVED || t.getStatus() == TicketStatus.CLOSED) {
            throw new BusinessException("Cannot assign a resolved or closed ticket");
        }
        User tech = users.findById(req.technicianId())
                .orElseThrow(() -> new ResourceNotFoundException("User " + req.technicianId() + " not found"));
        if (tech.getRole() != Role.TECHNICIAN || !tech.isActive()) {
            throw new BusinessException("Assignee must be an active technician");
        }
        t.setAssignedTo(tech);
        if (t.getStatus() == TicketStatus.OPEN) t.setStatus(TicketStatus.ASSIGNED);
        log(t, me, "ASSIGNED", "Assigned to " + tech.getFullName());
        return mapper.ticket(t);
    }

    @Transactional
    public TicketDto changeStatus(Long id, StatusRequest req) {
        User me = currentUserService.get();
        Ticket t = find(id);
        TicketStatus target = req.status();

        if (me.getRole() == Role.TECHNICIAN && !isAssignedTo(me, t)) {
            throw new AccessDeniedException("Only the assigned technician can change this ticket's status");
        }
        if (me.getRole() == Role.EMPLOYEE && !(isOwner(me, t)
                && t.getStatus() == TicketStatus.RESOLVED && target == TicketStatus.CLOSED)) {
            throw new AccessDeniedException("Employees can only close their own resolved tickets");
        }
        TicketStatus old = t.getStatus();
        if (!old.allowedNext().contains(target)) {
            throw new BusinessException("Cannot move ticket from " + old + " to " + target);
        }
        if (target == TicketStatus.ASSIGNED && t.getAssignedTo() == null) {
            throw new BusinessException("Assign a technician before setting the status to ASSIGNED");
        }
        if (target == TicketStatus.OPEN) t.setAssignedTo(null);
        t.setStatus(target);
        log(t, me, "STATUS_CHANGED", old + " -> " + target);
        return mapper.ticket(t);
    }

    @Transactional
    public CommentDto addComment(Long id, CommentRequest req) {
        User me = currentUserService.get();
        Ticket t = find(id);
        assertCanView(me, t);
        TicketComment c = new TicketComment();
        c.setTicket(t);
        c.setAuthor(me);
        c.setContent(req.content().trim());
        TicketComment saved = comments.save(c);
        log(t, me, "COMMENTED", "Added a comment");
        return mapper.comment(saved);
    }

    @Transactional(readOnly = true)
    public List<CommentDto> comments(Long id) {
        assertCanView(currentUserService.get(), find(id));
        return comments.findByTicketIdOrderByCreatedAtAsc(id).stream().map(mapper::comment).toList();
    }

    @Transactional(readOnly = true)
    public List<HistoryDto> history(Long id) {
        assertCanView(currentUserService.get(), find(id));
        return histories.findByTicketIdOrderByCreatedAtDesc(id).stream().map(mapper::history).toList();
    }

    // ---- helpers ----
    private Ticket find(Long id) {
        return tickets.findById(id).orElseThrow(() -> new ResourceNotFoundException("Ticket " + id + " not found"));
    }

    private Category findCategory(Long id) {
        return categories.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category " + id + " not found"));
    }

    private boolean isOwner(User u, Ticket t) {
        return t.getCreatedBy().getId().equals(u.getId());
    }

    private boolean isAssignedTo(User u, Ticket t) {
        return t.getAssignedTo() != null && t.getAssignedTo().getId().equals(u.getId());
    }

    private void assertCanView(User me, Ticket t) {
        if (me.getRole() == Role.EMPLOYEE && !isOwner(me, t)) {
            throw new AccessDeniedException("You cannot access this ticket");
        }
    }

    private void log(Ticket t, User actor, String action, String details) {
        TicketHistory h = new TicketHistory();
        h.setTicket(t);
        h.setActor(actor);
        h.setAction(action);
        h.setDetails(details);
        histories.save(h);
    }
}

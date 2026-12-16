package com.helpdeskpro;

import com.helpdeskpro.dto.Dtos.AssignRequest;
import com.helpdeskpro.dto.Dtos.StatusRequest;
import com.helpdeskpro.dto.Dtos.TicketDto;
import com.helpdeskpro.dto.Dtos.TicketRequest;
import com.helpdeskpro.entity.Category;
import com.helpdeskpro.entity.Ticket;
import com.helpdeskpro.entity.User;
import com.helpdeskpro.enums.Priority;
import com.helpdeskpro.enums.Role;
import com.helpdeskpro.enums.TicketStatus;
import com.helpdeskpro.exception.BusinessException;
import com.helpdeskpro.mapper.TicketMapper;
import com.helpdeskpro.repository.*;
import com.helpdeskpro.security.CurrentUserService;
import com.helpdeskpro.service.TicketService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {
    @Mock TicketRepository tickets;
    @Mock CategoryRepository categories;
    @Mock UserRepository users;
    @Mock TicketCommentRepository comments;
    @Mock TicketHistoryRepository histories;
    @Mock CurrentUserService current;

    TicketService service;
    User admin, techA, techB, employee, otherEmployee;
    Category category;

    @BeforeEach
    void setUp() {
        service = new TicketService(tickets, categories, users, comments, histories, current, new TicketMapper());
        admin = user(1L, "Admin", Role.ADMIN);
        techA = user(2L, "Tech A", Role.TECHNICIAN);
        techB = user(3L, "Tech B", Role.TECHNICIAN);
        employee = user(4L, "Emma", Role.EMPLOYEE);
        otherEmployee = user(5L, "Omar", Role.EMPLOYEE);
        category = new Category();
        category.setId(10L);
        category.setName("Hardware");
    }

    private User user(Long id, String name, Role role) {
        User u = new User();
        u.setId(id);
        u.setFullName(name);
        u.setEmail(name.toLowerCase().replace(' ', '.') + "@test.local");
        u.setRole(role);
        u.setActive(true);
        return u;
    }

    private Ticket ticket(TicketStatus status, User assignedTo) {
        Ticket t = new Ticket();
        t.setId(100L);
        t.setTitle("Broken laptop");
        t.setDescription("Does not boot");
        t.setPriority(Priority.HIGH);
        t.setCategory(category);
        t.setCreatedBy(employee);
        t.setAssignedTo(assignedTo);
        t.setStatus(status);
        return t;
    }

    // ---- creation ----
    @Test
    void createTicket_startsOpenAndRecordsHistory() {
        when(current.get()).thenReturn(employee);
        when(categories.findById(10L)).thenReturn(Optional.of(category));
        when(tickets.save(any(Ticket.class))).thenAnswer(inv -> {
            Ticket t = inv.getArgument(0);
            t.setId(100L);
            return t;
        });

        TicketDto dto = service.create(new TicketRequest("  Broken laptop ", "Does not boot", Priority.HIGH, 10L));

        assertEquals(TicketStatus.OPEN, dto.status());
        assertEquals("Broken laptop", dto.title());
        assertEquals(employee.getId(), dto.createdBy().id());
        verify(histories).save(any());
    }

    // ---- assignment ----
    @Test
    void assign_byAdmin_setsTechnicianAndMovesToAssigned() {
        Ticket t = ticket(TicketStatus.OPEN, null);
        when(current.get()).thenReturn(admin);
        when(tickets.findById(100L)).thenReturn(Optional.of(t));
        when(users.findById(2L)).thenReturn(Optional.of(techA));

        TicketDto dto = service.assign(100L, new AssignRequest(2L));

        assertEquals(TicketStatus.ASSIGNED, dto.status());
        assertEquals(2L, dto.assignedTo().id());
    }

    @Test
    void assign_technicianToAnotherTechnician_isForbidden() {
        when(current.get()).thenReturn(techA);
        assertThrows(AccessDeniedException.class, () -> service.assign(100L, new AssignRequest(3L)));
        verify(tickets, never()).findById(any());
    }

    @Test
    void assign_byEmployee_isForbidden() {
        when(current.get()).thenReturn(employee);
        assertThrows(AccessDeniedException.class, () -> service.assign(100L, new AssignRequest(2L)));
    }

    @Test
    void assign_toNonTechnician_isRejected() {
        Ticket t = ticket(TicketStatus.OPEN, null);
        when(current.get()).thenReturn(admin);
        when(tickets.findById(100L)).thenReturn(Optional.of(t));
        when(users.findById(4L)).thenReturn(Optional.of(employee));

        assertThrows(BusinessException.class, () -> service.assign(100L, new AssignRequest(4L)));
    }

    // ---- status changes ----
    @Test
    void changeStatus_assignedTechnician_canStartWork() {
        Ticket t = ticket(TicketStatus.ASSIGNED, techA);
        when(current.get()).thenReturn(techA);
        when(tickets.findById(100L)).thenReturn(Optional.of(t));

        TicketDto dto = service.changeStatus(100L, new StatusRequest(TicketStatus.IN_PROGRESS));

        assertEquals(TicketStatus.IN_PROGRESS, dto.status());
    }

    @Test
    void changeStatus_invalidTransition_isRejected() {
        Ticket t = ticket(TicketStatus.OPEN, null);
        when(current.get()).thenReturn(admin);
        when(tickets.findById(100L)).thenReturn(Optional.of(t));

        assertThrows(BusinessException.class,
                () -> service.changeStatus(100L, new StatusRequest(TicketStatus.RESOLVED)));
    }

    @Test
    void changeStatus_otherTechnician_isForbidden() {
        Ticket t = ticket(TicketStatus.ASSIGNED, techA);
        when(current.get()).thenReturn(techB);
        when(tickets.findById(100L)).thenReturn(Optional.of(t));

        assertThrows(AccessDeniedException.class,
                () -> service.changeStatus(100L, new StatusRequest(TicketStatus.IN_PROGRESS)));
    }

    @Test
    void changeStatus_employeeCanOnlyCloseOwnResolvedTicket() {
        Ticket open = ticket(TicketStatus.OPEN, null);
        when(current.get()).thenReturn(employee);
        when(tickets.findById(100L)).thenReturn(Optional.of(open));
        assertThrows(AccessDeniedException.class,
                () -> service.changeStatus(100L, new StatusRequest(TicketStatus.CLOSED)));

        open.setStatus(TicketStatus.RESOLVED);
        assertEquals(TicketStatus.CLOSED,
                service.changeStatus(100L, new StatusRequest(TicketStatus.CLOSED)).status());
    }

    // ---- authorization on read/delete ----
    @Test
    void get_employeeCannotSeeSomeoneElsesTicket() {
        Ticket t = ticket(TicketStatus.OPEN, null);
        when(current.get()).thenReturn(otherEmployee);
        when(tickets.findById(100L)).thenReturn(Optional.of(t));

        assertThrows(AccessDeniedException.class, () -> service.get(100L));
    }

    @Test
    void delete_technicianIsForbidden_adminIsAllowed() {
        Ticket t = ticket(TicketStatus.OPEN, null);
        when(current.get()).thenReturn(techA).thenReturn(admin);
        when(tickets.findById(100L)).thenReturn(Optional.of(t));

        assertThrows(AccessDeniedException.class, () -> service.delete(100L));
        service.delete(100L);
        verify(tickets).delete(t);
    }
}

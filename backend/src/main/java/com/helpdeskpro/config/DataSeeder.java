package com.helpdeskpro.config;

import com.helpdeskpro.entity.*;
import com.helpdeskpro.enums.Priority;
import com.helpdeskpro.enums.Role;
import com.helpdeskpro.enums.TicketStatus;
import com.helpdeskpro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Inserts demo accounts and tickets on first start when app.seed-demo=true. Passwords are hashed with BCrypt. */
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.seed-demo", havingValue = "true")
public class DataSeeder implements CommandLineRunner {
    private final UserRepository users;
    private final CategoryRepository categories;
    private final TicketRepository tickets;
    private final TicketCommentRepository comments;
    private final TicketHistoryRepository histories;
    private final PasswordEncoder encoder;

    private static final String[] TITLES = {
            "Laptop will not boot after Windows update", "VPN disconnects every 10 minutes",
            "Need access to the shared finance drive", "Printer on floor 2 keeps jamming",
            "Outlook not syncing on mobile", "Install Adobe Acrobat Pro", "Wi-Fi very slow in meeting room B",
            "External monitor flickers", "Password reset email never arrives", "Teams cannot detect camera",
            "New hire workstation setup", "Antivirus licence expired"};
    private static final TicketStatus[] STATUSES = {TicketStatus.OPEN, TicketStatus.ASSIGNED,
            TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED, TicketStatus.CLOSED};
    private static final Priority[] PRIORITIES = {Priority.MEDIUM, Priority.HIGH, Priority.LOW, Priority.CRITICAL};

    @Override
    @Transactional
    public void run(String... args) {
        if (users.count() > 0) return;

        users.save(user("Sarah Admin", "admin@helpdesk.local", "Admin@123", Role.ADMIN));
        User t1 = users.save(user("Tom Technician", "tech@helpdesk.local", "Tech@1234", Role.TECHNICIAN));
        User t2 = users.save(user("Lina Support", "tech2@helpdesk.local", "Tech@1234", Role.TECHNICIAN));
        User e1 = users.save(user("Emma Employee", "employee@helpdesk.local", "Employee@123", Role.EMPLOYEE));
        User e2 = users.save(user("Omar Employee", "employee2@helpdesk.local", "Employee@123", Role.EMPLOYEE));

        List<Category> cats = categories.findAll();
        for (int i = 0; i < TITLES.length; i++) {
            TicketStatus status = STATUSES[i % STATUSES.length];
            User creator = i % 2 == 0 ? e1 : e2;
            User tech = i % 2 == 0 ? t1 : t2;
            Ticket t = new Ticket();
            t.setTitle(TITLES[i]);
            t.setDescription("Demo ticket: " + TITLES[i] + ". Please investigate and advise.");
            t.setPriority(PRIORITIES[i % PRIORITIES.length]);
            t.setCategory(cats.get(i % cats.size()));
            t.setCreatedBy(creator);
            t.setStatus(status);
            if (status != TicketStatus.OPEN) t.setAssignedTo(tech);
            Ticket saved = tickets.save(t);
            log(saved, creator, "CREATED", "Ticket created with priority " + saved.getPriority());
            if (status != TicketStatus.OPEN) {
                log(saved, tech, "ASSIGNED", "Assigned to " + tech.getFullName());
                comment(saved, tech, "Looking into this now.");
            }
            if (status == TicketStatus.RESOLVED || status == TicketStatus.CLOSED) {
                log(saved, tech, "STATUS_CHANGED", "IN_PROGRESS -> RESOLVED");
                comment(saved, tech, "Fixed. Please confirm everything works.");
            }
        }
    }

    private User user(String name, String email, String rawPassword, Role role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPassword(encoder.encode(rawPassword));
        u.setRole(role);
        u.setActive(true);
        return u;
    }

    private void log(Ticket t, User actor, String action, String details) {
        TicketHistory h = new TicketHistory();
        h.setTicket(t); h.setActor(actor); h.setAction(action); h.setDetails(details);
        histories.save(h);
    }

    private void comment(Ticket t, User author, String text) {
        TicketComment c = new TicketComment();
        c.setTicket(t); c.setAuthor(author); c.setContent(text);
        comments.save(c);
    }
}

package com.helpdeskpro.mapper;

import com.helpdeskpro.dto.Dtos.CommentDto;
import com.helpdeskpro.dto.Dtos.HistoryDto;
import com.helpdeskpro.dto.Dtos.TicketDto;
import com.helpdeskpro.dto.Dtos.UserSummary;
import com.helpdeskpro.entity.Ticket;
import com.helpdeskpro.entity.TicketComment;
import com.helpdeskpro.entity.TicketHistory;
import com.helpdeskpro.entity.User;
import org.springframework.stereotype.Component;

@Component
public class TicketMapper {

    private UserSummary summary(User u) {
        return u == null ? null : new UserSummary(u.getId(), u.getFullName());
    }

    public TicketDto ticket(Ticket t) {
        return new TicketDto(t.getId(), t.getTitle(), t.getDescription(), t.getStatus(), t.getPriority(),
                t.getCategory().getId(), t.getCategory().getName(),
                summary(t.getCreatedBy()), summary(t.getAssignedTo()),
                t.getCreatedAt(), t.getUpdatedAt());
    }

    public CommentDto comment(TicketComment c) {
        return new CommentDto(c.getId(), summary(c.getAuthor()), c.getContent(), c.getCreatedAt());
    }

    public HistoryDto history(TicketHistory h) {
        return new HistoryDto(h.getId(), h.getTicket().getId(), h.getTicket().getTitle(),
                summary(h.getActor()), h.getAction(), h.getDetails(), h.getCreatedAt());
    }
}

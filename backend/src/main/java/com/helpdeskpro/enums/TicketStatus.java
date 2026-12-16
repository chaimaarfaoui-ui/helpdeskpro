package com.helpdeskpro.enums;

import java.util.EnumSet;
import java.util.Set;

/** Ticket lifecycle. The allowed transitions are enforced in TicketService. */
public enum TicketStatus {
    OPEN, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED;

    public Set<TicketStatus> allowedNext() {
        return switch (this) {
            case OPEN -> EnumSet.of(ASSIGNED, CLOSED);
            case ASSIGNED -> EnumSet.of(OPEN, IN_PROGRESS);
            case IN_PROGRESS -> EnumSet.of(ASSIGNED, RESOLVED);
            case RESOLVED -> EnumSet.of(IN_PROGRESS, CLOSED);
            case CLOSED -> EnumSet.noneOf(TicketStatus.class);
        };
    }
}

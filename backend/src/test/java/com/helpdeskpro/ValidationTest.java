package com.helpdeskpro;

import com.helpdeskpro.dto.Dtos.LoginRequest;
import com.helpdeskpro.dto.Dtos.RegisterRequest;
import com.helpdeskpro.dto.Dtos.TicketRequest;
import com.helpdeskpro.enums.Priority;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ValidationTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void ticketRequest_requiresTitleDescriptionAndCategory() {
        var violations = validator.validate(new TicketRequest("", " ", Priority.LOW, null));
        assertEquals(3, violations.size());
    }

    @Test
    void ticketRequest_titleTooLong_isRejected() {
        var violations = validator.validate(new TicketRequest("x".repeat(151), "ok", Priority.LOW, 1L));
        assertEquals(1, violations.size());
    }

    @Test
    void registerRequest_validatesEmailAndPasswordLength() {
        var violations = validator.validate(new RegisterRequest("Emma", "not-an-email", "short"));
        assertEquals(2, violations.size());
        assertTrue(validator.validate(new RegisterRequest("Emma", "emma@test.local", "longenough1")).isEmpty());
    }

    @Test
    void loginRequest_requiresBothFields() {
        assertEquals(2, validator.validate(new LoginRequest("", "")).size());
    }
}

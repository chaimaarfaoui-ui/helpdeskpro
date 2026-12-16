package com.helpdeskpro;

import com.helpdeskpro.security.JwtService;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    private static final String SECRET = "unit-test-secret-unit-test-secret-1234567890";

    @Test
    void generatedToken_roundTripsEmail() {
        JwtService jwt = new JwtService(SECRET, 60_000);
        String token = jwt.generateToken("emma@test.local", "EMPLOYEE");
        assertTrue(jwt.isValid(token));
        assertEquals("emma@test.local", jwt.extractEmail(token));
    }

    @Test
    void tamperedToken_isRejected() {
        JwtService jwt = new JwtService(SECRET, 60_000);
        String token = jwt.generateToken("emma@test.local", "EMPLOYEE");
        String tampered = token.substring(0, token.length() - 2) + (token.endsWith("aa") ? "bb" : "aa");
        assertFalse(jwt.isValid(tampered));
        assertThrows(JwtException.class, () -> jwt.extractEmail(tampered));
    }

    @Test
    void tokenSignedWithAnotherSecret_isRejected() {
        String token = new JwtService("another-secret-another-secret-another-secret!", 60_000)
                .generateToken("emma@test.local", "EMPLOYEE");
        assertFalse(new JwtService(SECRET, 60_000).isValid(token));
    }

    @Test
    void expiredToken_isRejected() {
        JwtService jwt = new JwtService(SECRET, -1_000);
        assertFalse(jwt.isValid(jwt.generateToken("emma@test.local", "EMPLOYEE")));
    }
}

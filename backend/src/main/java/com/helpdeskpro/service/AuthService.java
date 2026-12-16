package com.helpdeskpro.service;

import com.helpdeskpro.dto.Dtos.AuthResponse;
import com.helpdeskpro.dto.Dtos.LoginRequest;
import com.helpdeskpro.dto.Dtos.RegisterRequest;
import com.helpdeskpro.entity.User;
import com.helpdeskpro.enums.Role;
import com.helpdeskpro.exception.ConflictException;
import com.helpdeskpro.mapper.UserMapper;
import com.helpdeskpro.repository.UserRepository;
import com.helpdeskpro.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserMapper mapper;

    /** Public registration always creates an EMPLOYEE. Privileged roles are assigned by an admin. */
    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email is already registered");
        }
        User u = new User();
        u.setFullName(req.fullName().trim());
        u.setEmail(email);
        u.setPassword(encoder.encode(req.password()));
        u.setRole(Role.EMPLOYEE);
        u.setActive(true);
        User saved = users.save(u);
        return new AuthResponse(jwtService.generateToken(saved.getEmail(), saved.getRole().name()), mapper.toDto(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        // throws BadCredentialsException / DisabledException, mapped to 401 by GlobalExceptionHandler
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));
        User u = users.findByEmailIgnoreCase(email).orElseThrow();
        return new AuthResponse(jwtService.generateToken(u.getEmail(), u.getRole().name()), mapper.toDto(u));
    }
}

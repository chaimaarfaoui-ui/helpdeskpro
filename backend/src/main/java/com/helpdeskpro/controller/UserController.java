package com.helpdeskpro.controller;

import com.helpdeskpro.dto.Dtos.*;
import com.helpdeskpro.enums.Role;
import com.helpdeskpro.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService service;

    @GetMapping("/me")
    public UserDto me() { return service.me(); }

    @PutMapping("/me")
    public UserDto updateMe(@Valid @RequestBody ProfileUpdateRequest req) { return service.updateProfile(req); }

    @PutMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody PasswordChangeRequest req) { service.changePassword(req); }

    @GetMapping("/technicians")
    @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
    public List<UserDto> technicians() { return service.technicians(); }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserDto> list(@RequestParam(required = false) Role role, @RequestParam(required = false) String q) {
        return service.list(role, q);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserDto get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto create(@Valid @RequestBody UserCreateRequest req) { return service.create(req); }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserDto update(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest req) {
        return service.update(id, req);
    }

    @PatchMapping("/{id}/active")
    @PreAuthorize("hasRole('ADMIN')")
    public UserDto setActive(@PathVariable Long id, @Valid @RequestBody ActiveRequest req) {
        return service.setActive(id, req.active());
    }
}

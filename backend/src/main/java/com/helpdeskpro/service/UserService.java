package com.helpdeskpro.service;

import com.helpdeskpro.dto.Dtos.*;
import com.helpdeskpro.entity.User;
import com.helpdeskpro.enums.Role;
import com.helpdeskpro.exception.BusinessException;
import com.helpdeskpro.exception.ConflictException;
import com.helpdeskpro.exception.ResourceNotFoundException;
import com.helpdeskpro.mapper.UserMapper;
import com.helpdeskpro.repository.UserRepository;
import com.helpdeskpro.security.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final UserMapper mapper;
    private final CurrentUserService currentUser;

    /** Filtering is done in memory: a helpdesk has hundreds of users, not millions. */
    @Transactional(readOnly = true)
    public List<UserDto> list(Role role, String q) {
        String needle = q == null ? "" : q.trim().toLowerCase();
        return users.findAll(Sort.by("fullName")).stream()
                .filter(u -> role == null || u.getRole() == role)
                .filter(u -> needle.isEmpty() || u.getFullName().toLowerCase().contains(needle)
                        || u.getEmail().toLowerCase().contains(needle))
                .map(mapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserDto> technicians() {
        return users.findByRoleAndActiveTrueOrderByFullName(Role.TECHNICIAN).stream().map(mapper::toDto).toList();
    }

    @Transactional(readOnly = true)
    public UserDto get(Long id) {
        return mapper.toDto(find(id));
    }

    @Transactional
    public UserDto create(UserCreateRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email is already registered");
        }
        User u = new User();
        u.setFullName(req.fullName().trim());
        u.setEmail(email);
        u.setPassword(encoder.encode(req.password()));
        u.setRole(req.role());
        u.setActive(true);
        return mapper.toDto(users.save(u));
    }

    @Transactional
    public UserDto update(Long id, UserUpdateRequest req) {
        User u = find(id);
        guardSelf(u, req.role(), req.active());
        u.setFullName(req.fullName().trim());
        u.setRole(req.role());
        u.setActive(req.active());
        return mapper.toDto(u);
    }

    @Transactional
    public UserDto setActive(Long id, boolean active) {
        User u = find(id);
        guardSelf(u, u.getRole(), active);
        u.setActive(active);
        return mapper.toDto(u);
    }

    @Transactional(readOnly = true)
    public UserDto me() {
        return mapper.toDto(currentUser.get());
    }

    @Transactional
    public UserDto updateProfile(ProfileUpdateRequest req) {
        User u = currentUser.get();
        u.setFullName(req.fullName().trim());
        return mapper.toDto(u);
    }

    @Transactional
    public void changePassword(PasswordChangeRequest req) {
        User u = currentUser.get();
        if (!encoder.matches(req.currentPassword(), u.getPassword())) {
            throw new BusinessException("Current password is incorrect");
        }
        u.setPassword(encoder.encode(req.newPassword()));
    }

    /** An admin must not lock themselves out. */
    private void guardSelf(User target, Role newRole, boolean newActive) {
        User me = currentUser.get();
        if (me.getId().equals(target.getId()) && (!newActive || newRole != Role.ADMIN)) {
            throw new BusinessException("You cannot deactivate or demote your own account");
        }
    }

    private User find(Long id) {
        return users.findById(id).orElseThrow(() -> new ResourceNotFoundException("User " + id + " not found"));
    }
}

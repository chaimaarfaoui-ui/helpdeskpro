package com.helpdeskpro.mapper;

import com.helpdeskpro.dto.Dtos.UserDto;
import com.helpdeskpro.dto.Dtos.UserSummary;
import com.helpdeskpro.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    public UserDto toDto(User u) {
        return new UserDto(u.getId(), u.getFullName(), u.getEmail(), u.getRole(), u.isActive(), u.getCreatedAt());
    }

    public UserSummary toSummary(User u) {
        return u == null ? null : new UserSummary(u.getId(), u.getFullName());
    }
}

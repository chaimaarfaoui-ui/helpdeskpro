package com.helpdeskpro.dto;

import com.helpdeskpro.enums.Priority;
import com.helpdeskpro.enums.Role;
import com.helpdeskpro.enums.TicketStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/** All request/response DTOs, grouped in one holder to keep the package small. */
public final class Dtos {
    private Dtos() {}

    // ---- auth ----
    public record RegisterRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 190) String email,
            @NotBlank @Size(min = 8, max = 72) String password) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record AuthResponse(String token, UserDto user) {}

    // ---- users ----
    public record UserDto(Long id, String fullName, String email, Role role, boolean active, Instant createdAt) {}

    public record UserSummary(Long id, String fullName) {}

    public record UserCreateRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 190) String email,
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotNull Role role) {}

    public record UserUpdateRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotNull Role role,
            @NotNull Boolean active) {}

    public record ActiveRequest(@NotNull Boolean active) {}

    public record ProfileUpdateRequest(@NotBlank @Size(max = 120) String fullName) {}

    public record PasswordChangeRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 72) String newPassword) {}

    // ---- categories ----
    public record CategoryDto(Long id, String name, String description) {}

    public record CategoryRequest(@NotBlank @Size(max = 80) String name, @Size(max = 255) String description) {}

    // ---- tickets ----
    public record TicketRequest(
            @NotBlank @Size(max = 150) String title,
            @NotBlank @Size(max = 5000) String description,
            @NotNull Priority priority,
            @NotNull Long categoryId) {}

    public record TicketDto(Long id, String title, String description, TicketStatus status, Priority priority,
                            Long categoryId, String categoryName, UserSummary createdBy, UserSummary assignedTo,
                            Instant createdAt, Instant updatedAt) {}

    public record AssignRequest(@NotNull Long technicianId) {}

    public record StatusRequest(@NotNull TicketStatus status) {}

    public record CommentRequest(@NotBlank @Size(max = 2000) String content) {}

    public record CommentDto(Long id, UserSummary author, String content, Instant createdAt) {}

    public record HistoryDto(Long id, Long ticketId, String ticketTitle, UserSummary actor,
                             String action, String details, Instant createdAt) {}

    public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {}

    // ---- dashboard ----
    public record WorkloadItem(Long technicianId, String technicianName, long activeTickets) {}

    public record DashboardDto(long total, long open, long inProgress, long resolved,
                               Map<String, Long> byPriority, Map<String, Long> byStatus,
                               List<WorkloadItem> workload, List<HistoryDto> recentActivity) {}

    // ---- errors ----
    public record ErrorResponse(Instant timestamp, int status, String error, String message,
                                Map<String, String> fieldErrors, String path) {}
}

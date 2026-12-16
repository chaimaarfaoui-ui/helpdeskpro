package com.helpdeskpro.controller;

import com.helpdeskpro.dto.Dtos.*;
import com.helpdeskpro.enums.Priority;
import com.helpdeskpro.enums.TicketStatus;
import com.helpdeskpro.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {
    private final TicketService service;

    @GetMapping
    public PageResponse<TicketDto> search(@RequestParam(required = false) String q,
                                          @RequestParam(required = false) TicketStatus status,
                                          @RequestParam(required = false) Priority priority,
                                          @RequestParam(required = false) Long categoryId,
                                          @RequestParam(required = false) Long assignedToId,
                                          @ParameterObject @PageableDefault(size = 10, sort = "createdAt",
                                                  direction = Sort.Direction.DESC) Pageable pageable) {
        return service.search(q, status, priority, categoryId, assignedToId, pageable);
    }

    @GetMapping("/{id}")
    public TicketDto get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TicketDto create(@Valid @RequestBody TicketRequest req) { return service.create(req); }

    @PutMapping("/{id}")
    public TicketDto update(@PathVariable Long id, @Valid @RequestBody TicketRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }

    @PatchMapping("/{id}/assignee")
    public TicketDto assign(@PathVariable Long id, @Valid @RequestBody AssignRequest req) {
        return service.assign(id, req);
    }

    @PatchMapping("/{id}/status")
    public TicketDto status(@PathVariable Long id, @Valid @RequestBody StatusRequest req) {
        return service.changeStatus(id, req);
    }

    @GetMapping("/{id}/comments")
    public List<CommentDto> comments(@PathVariable Long id) { return service.comments(id); }

    @PostMapping("/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentDto addComment(@PathVariable Long id, @Valid @RequestBody CommentRequest req) {
        return service.addComment(id, req);
    }

    @GetMapping("/{id}/history")
    public List<HistoryDto> history(@PathVariable Long id) { return service.history(id); }
}

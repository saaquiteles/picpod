package com.picpod.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

@RestController
@RequestMapping("/api/sessions")
@CrossOrigin(origins = "http://localhost:5173", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.OPTIONS})
public class SessionController {

    private final AtomicInteger totalSessionsCount = new AtomicInteger(0);

    // Get total session count
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSessionStats() {
        return ResponseEntity.ok(Map.of(
            "totalSessions", totalSessionsCount.get()
        ));
    }

    // Increment session count when a photo strip is generated
    @PostMapping("/log")
    public ResponseEntity<Map<String, Object>> logSession() {
        int currentCount = totalSessionsCount.incrementAndGet();
        return ResponseEntity.ok(Map.of(
            "message", "Session logged successfully!",
            "totalSessions", currentCount
        ));
    }
}
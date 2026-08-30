package com.picpod.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// @RestController registers this class as an HTTP REST endpoint handler
@RestController
@RequestMapping("/api")
public class HealthController {

    // Handles GET requests to http://localhost:8080/api/health
    @GetMapping("/health")
    public Map<String, String> healthCheck() {
        return Map.of(
            "status", "UP",
            "message", "PicPod Backend API is running smoothly!"
        );
    }
}
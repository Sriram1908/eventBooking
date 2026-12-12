package com.example.demo.exception;

/**
 * Thrown when client input violates request or ticket constraints (HTTP 400).
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}

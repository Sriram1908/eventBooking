package com.example.demo.exception;

/**
 * Thrown when an operation conflicts with current resource state or uniqueness rules (HTTP 409).
 */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}

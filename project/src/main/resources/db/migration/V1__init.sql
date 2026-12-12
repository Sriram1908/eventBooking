-- Initial schema for Event Ticket Booking System (MySQL 8+)

CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role ENUM('USER', 'ADMIN') NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email)
);

CREATE TABLE events (
    id BIGINT NOT NULL AUTO_INCREMENT,
    code VARCHAR(30) NOT NULL,
    name VARCHAR(150) NOT NULL,
    venue VARCHAR(150) NOT NULL,
    category VARCHAR(30) NOT NULL,
    start_time DATETIME(6) NOT NULL,
    ticket_price DECIMAL(10, 2) NOT NULL,
    seats_available INT NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_events_code UNIQUE (code),
    CONSTRAINT chk_events_seats_non_negative CHECK (seats_available >= 0),
    CONSTRAINT chk_events_price_non_negative CHECK (ticket_price >= 0)
);

CREATE INDEX idx_events_start_time ON events (start_time);

CREATE TABLE bookings (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    event_id BIGINT NOT NULL,
    tickets INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    booked_at DATETIME(6) NOT NULL,
    status ENUM('CONFIRMED', 'CANCELLED') NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_bookings_event FOREIGN KEY (event_id) REFERENCES events (id),
    CONSTRAINT chk_bookings_tickets_positive CHECK (tickets >= 1)
);

CREATE INDEX idx_bookings_user_booked_at ON bookings (user_id, booked_at);
CREATE INDEX idx_bookings_event_id ON bookings (event_id);

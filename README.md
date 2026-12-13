# Event Ticket Booking System

A full-stack web application for browsing events, booking tickets, and managing event listings. Users can create accounts, explore upcoming events, book tickets, and manage their bookings. Administrators can create and manage events through an admin dashboard.

## Features

### User Features

- Create a new account and log in.
- Browse upcoming events.
- View event details, including venue, date, ticket price, and available seats.
- Search and filter events.
- Book multiple tickets for an event.
- View booking confirmation and booking history.
- Cancel eligible bookings.
- View booking status and total booking price.

### Admin Features

- Log in using the configured admin account.
- Access the admin dashboard.
- Create new events.
- Edit existing event details.
- Add more seats to an event.
- Delete events when deletion is permitted.
- Manage event listings.

### Booking and Validation

- Prevent bookings when insufficient seats are available.
- Calculate the total price based on ticket quantity and event price.
- Update available seats after successful bookings.
- Restore available seats when bookings are cancelled.
- Restrict users to managing their own bookings.
- Validate event and booking inputs.
- Prevent invalid booking operations.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML5, CSS3 |
| Styling | Tailwind CSS |
| Routing | React Router |
| Backend | Java, Spring Boot |
| Persistence | Spring Data JPA, Hibernate |
| Database | MySQL |
| Database Migrations | Flyway |
| Authentication | Spring Security, JWT |
| Backend Testing | JUnit, Spring Boot Test |
| Frontend Testing | Vitest, React Testing Library |
| Build Tools | Maven, Vite, npm |
| Version Control | Git, GitHub |

## Project Structure

```text
event/
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── context/
│   │   └── lib/
│   ├── package.json
│   └── vite.config.js
│
├── project/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw.cmd
│
├── prompts/
│   └── links.md
│
├── Screenshots/
│
└── README.md
```

## Prerequisites

Install the following before running the application:

- Java (tested with Java 25).
- MySQL 8 or a compatible MySQL server.
- Node.js and npm.
- Git.

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Sriram1908/eventBooking.git
cd eventBooking
```

### 2. Database Setup

Start your MySQL server.

Create the database:

```sql
CREATE DATABASE ticketbooking;
```

The application uses Flyway to manage database schema migrations.

### 3. Backend Setup

Open a terminal in the backend directory:

```powershell
cd project
```

Configure the required environment variables:

```powershell
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="your_long_random_secret"
$env:ADMIN_PASSWORD="your_admin_password"
```

The following variable is optional. Its default value allows the local Vite frontend:

```powershell
$env:CORS_ORIGINS="http://localhost:5173"
```

Run the backend:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

```text
http://localhost:8080
```

**Configuration notes:**

- `DB_PASSWORD` is the password for the configured MySQL user.
- `JWT_SECRET` is used to sign authentication tokens. Set a strong secret rather than relying on the development fallback.
- `ADMIN_PASSWORD` sets the password for the configured admin account.
- `CORS_ORIGINS` controls which frontend origin is allowed to access the backend.
- The admin email is configured in the backend application properties.

### 4. Frontend Setup

Open another terminal in the repository root:

```powershell
cd Frontend
```

Install dependencies:

```powershell
npm install
```

Start the frontend:

```powershell
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

The Vite development server proxies API requests to the backend running on port `8080`.

## Running Tests

### Backend Tests

From the `project` directory:

```powershell
.\mvnw.cmd test
```

**Latest backend test results:**

| Result | Count |
|---|---:|
| Tests run | 105 |
| Passed | 105 |
| Failures | 0 |
| Errors | 0 |
| Skipped | 0 |

Build result: **BUILD SUCCESS**

### Frontend Tests

From the `Frontend` directory:

```powershell
npm test
```

### Frontend Production Build

```powershell
npm run build
```

### Frontend Lint

```powershell
npm run lint
```

Frontend test execution and build evidence are included in the `Screenshots/` directory.

## Application Screenshots

The following screenshots demonstrate the main application workflows.

### User Interface

**User page**

![User page](Screenshots/userPage.png)

**Create an account**

![Create account](Screenshots/createAccount.png)

**Upcoming events**

![Upcoming events](Screenshots/userEventList.png)

**Booking confirmation**

![Booking confirmation](Screenshots/userBookingConfirmation.png)

**My bookings**

![My bookings](Screenshots/userBookingHistory.png)

**User bookings**

![User bookings](Screenshots/userBookings.png)

**Available seats after booking**

![Available seats](Screenshots/BookingLeft.png)

### Admin Interface

**Admin dashboard**

![Admin dashboard](Screenshots/AdminPage.png)

**Event administration**

![Event administration](Screenshots/EventAdmin.png)

**Create events**

![Create events](Screenshots/creatingEvents.png)

**Admin event creation page**

![Admin event creation](Screenshots/AdminPlaceToAddEvents.png)

**Update event seats**

![Update seats](Screenshots/updatesSeats.png)

### Booking Validation

![Sold Out Tickets](Screenshots/soldOutTickets.png)

![Duplicate Event](Screenshots/duplicateEvent.png)

### Booking Cancellation

![Cancel Booking](Screenshots/cancelBookingPage.png)

## Test Result Screenshots

The following screenshots provide evidence of test execution.

### Backend Tests

![Backend test results](Screenshots/backendTests.png)

### Frontend Tests

![Frontend test results](Screenshots/test.png)

![Frontend test results](Screenshots/testResults1.png)

![Frontend test results](Screenshots/testResult2.png)

![Frontend test results](Screenshots/testResults.png)

## My AI Usage

AI tools were used as development assistants during the assessment.

### Tools Used

- **ChatGPT:** Used for understanding requirements, discussing backend and frontend implementation, debugging errors, reviewing code, reasoning about test cases, and preparing documentation.
- **Claude:** Used as an additional AI assistant during development and problem solving.

### How AI Was Used

AI assistance was used for:

- Breaking down assessment requirements into implementation tasks.
- Discussing application structure and component responsibilities.
- Understanding Spring Boot, React, authentication, and booking workflows.
- Investigating compilation errors, runtime issues, and failing tests.
- Identifying edge cases and improving test coverage.
- Reviewing implementation decisions and documentation.

The implementation was developed and tested locally. AI suggestions were reviewed and applied as part of the development process.

### Reflection

Using AI helped speed up debugging and made it easier to explore implementation choices. Generated suggestions were reviewed rather than accepted blindly. I checked the code, ran the application, executed tests, and verified implemented functionality.

The assessment-related AI conversation history is included in the `prompts/` directory.

## Backend Technology Note

The assessment listed Node.js/TypeScript, Python, and Ruby as backend technology options. This project uses **Java with Spring Boot** instead.

This deviation is disclosed explicitly. The backend uses Spring Boot, Spring Security, Spring Data JPA, Hibernate, MySQL, Flyway, and JWT-based authentication.

## AI Conversation History

The `prompts/` directory contains the AI conversation history used during the assessment.

```text
prompts/
└── links.md
```

The file contains links to the relevant ChatGPT and Claude sessions. These are provided for transparency about AI assistance during development.

## Author

**SriRam**

GitHub: [Sriram1908](https://github.com/Sriram1908)

Repository: [Event Booking System](https://github.com/Sriram1908/eventBooking)

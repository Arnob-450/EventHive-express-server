# EventHive – Event & Ticket Booking Platform

EventHive is a backend-based Event and Ticket Booking Platform built with **Node.js, Express.js, TypeScript, and PostgreSQL**. It allows users to create and manage events, browse available events, book tickets, and manage their bookings through RESTful APIs.

The platform supports two types of users: **Attendees** and **Organizers**, with role-based access control to ensure secure access to different features.

## Features

### Authentication & Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control (RBAC).
- Support for Attendee and Organizer roles.

### Event Management
- Organizers can create events.
- View all available events.
- Search events by keyword.
- View event details by ID.
- Organizers can update their own events.
- Organizers can delete their own events if there are no confirmed bookings.

### Booking Management
- Authenticated users can book event tickets.
- Prevent organizers from booking their own events.
- Check event availability before booking.
- Automatically update available seats.
- Users can view their own bookings.
- Users can cancel their bookings.
- Restore available seats after cancellation.
- Use database transactions to maintain data consistency.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| pg | PostgreSQL database connection |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variable management |
| cors | Cross-origin resource sharing |

## Project Structure

```text
EventHive/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── middleware/
│   ├── utils/
│   └── server.ts
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd EventHive
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your actual configuration.

### 5. Run the Development Server

```bash
npm run dev
```

The server will start at:

```text
http://localhost:5000
```

## API Documentation

Base URL:

```text
http://localhost:5000/api/v1
```

### Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/signup` | Register a new user | Public |
| POST | `/auth/login` | Login user | Public |

### Event APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/events` | Create an event | Organizer |
| GET | `/events` | Get all events | Public |
| GET | `/events/:id` | Get event details | Public |
| PATCH | `/events/:id` | Update an event | Event Owner |
| DELETE | `/events/:id` | Delete an event | Event Owner |

**Search Events:**

```http
GET /api/v1/events?search=technology
```

### Booking APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Book event tickets | Authenticated |
| GET | `/bookings` | Get user's bookings | Authenticated |
| PATCH | `/bookings/:id/cancel` | Cancel a booking | Booking Owner |

## Authentication

EventHive uses JSON Web Tokens (JWT) to authenticate users.

For protected routes, include your access token in the request header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The platform uses role-based authorization:

- **Attendee:** Can browse events, book tickets, view bookings, and cancel their own bookings.
- **Organizer:** Can create events and manage their own events. Organizers can also book other organizers' events.

## Response Format

Successful API responses follow a consistent structure:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error responses follow this structure:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

## Database

EventHive uses PostgreSQL to store application data.

The database contains three main tables:

- **users:** Stores user information, credentials, and roles.
- **events:** Stores event details, pricing, and seat availability.
- **bookings:** Stores ticket booking information and booking status.

Database transactions are used during booking and cancellation operations to maintain data consistency.

## Security & Validation

- Passwords are securely hashed using bcrypt.
- JWT authentication protects private endpoints.
- Role-based access control restricts unauthorized operations.
- Parameterized SQL queries help prevent SQL injection.
- Input validation helps maintain data integrity.
- Event ownership is checked before update and delete operations.
- Database transactions help prevent inconsistent booking records.

## Author

**Tawhid Khan Arnob**

Software Engineering Student  
Daffodil International University

**GitHub:** [Arnob-450](https://github.com/Arnob-450)

---

If you find this project useful, consider giving the repository a ⭐ on GitHub.
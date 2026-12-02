# EventHive – Event & Ticket Booking Platform

EventHive is a backend-based Event and Ticket Booking Platform built with **Node.js, Express.js, TypeScript, and PostgreSQL**. It provides RESTful APIs that allow users to create and manage events, browse available events, book tickets, and manage their bookings.

The platform supports two types of users: **Attendees** and **Organizers**. It uses JWT authentication and Role-Based Access Control (RBAC) to ensure secure access to different features.

## Live Deployment

**Live API URL:** https://eventhive-express-serrver.vercel.app/

**API Base URL:**
```text
https://eventhive-express-serrver.vercel.app/api/v1
```

**GitHub Repository:** [Add your repository URL here]

## Features

### Authentication & Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-Based Access Control (RBAC).
- Support for Attendee and Organizer roles.

### Event Management
- Organizers can create events.
- Anyone can view available events.
- Search events by keyword.
- View event details by ID.
- Organizers can update their own events.
- Organizers can delete their own events if there are no confirmed bookings.

### Booking Management
- Authenticated users can book event tickets.
- Organizers cannot book their own events.
- Check event availability before booking.
- Automatically update available seats.
- Users can view their own bookings.
- Users can cancel their bookings.
- Restore available seats after cancellation.
- Database transactions maintain data consistency.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| pg | PostgreSQL connection and queries |
| bcrypt / bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variable management |
| cors | Cross-origin resource sharing |
| tsx | Development server |
| tsup | TypeScript build tool |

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
│   ├── app.ts
│   └── server.ts
├── dist/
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

Replace the placeholder values with your actual PostgreSQL connection string and JWT secret.

### 5. Run the Development Server

```bash
npm run dev
```

The development server will start at:

```text
http://localhost:5000
```

### 6. Build for Production

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

## Environment Variables

Create a `.env.example` file in the project root and include:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

## API Documentation

### Base URL

**Local:**
```text
http://localhost:5000/api/v1
```

**Production:**
```text
https://eventhive-express-serrver.vercel.app/api/v1
```

### Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/signup` | Register a new user | Public |
| POST | `/auth/login` | Login and receive an access token | Public |

**Signup request body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

The `role` can be `attendee` or `organizer`.

**Login request body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Event APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/events` | Create a new event | Organizer |
| GET | `/events` | Get all events | Public |
| GET | `/events/:id` | Get event details by ID | Public |
| PATCH | `/events/:id` | Update an event | Event Owner |
| DELETE | `/events/:id` | Delete an event | Event Owner |

**Create event request body:**

```json
{
  "title": "TypeScript Masterclass",
  "description": "A practical TypeScript learning event.",
  "category": "Technology",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 100,
  "price": 500
}
```

**Search events:**

```http
GET /api/v1/events?search=technology
```

The search parameter is optional.

**Update event:**

```http
PATCH /api/v1/events/:id
```

Send the event fields you want to update in the request body. Only the event owner can update the event.

**Delete event:**

```http
DELETE /api/v1/events/:id
```

Only the event owner can delete an event. Events with confirmed bookings cannot be deleted.

### Booking APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Book event tickets | Authenticated |
| GET | `/bookings` | Get the logged-in user's bookings | Authenticated |
| PATCH | `/bookings/:id/cancel` | Cancel a booking | Booking Owner |

**Create booking request body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The system checks event availability and prevents users from booking more tickets than the available seats.

**Cancel booking:**

```http
PATCH /api/v1/bookings/:id/cancel
```

The booking owner can cancel their booking. Available event seats are restored after successful cancellation.

## Authentication

EventHive uses JSON Web Tokens (JWT) to authenticate users.

For protected endpoints, include the access token in the request header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### Role-Based Access Control

- **Attendee:** Can browse events, book tickets, view their bookings, and cancel their own bookings.
- **Organizer:** Can create events and manage their own events. Organizers can also book events created by other organizers.

Unauthorized requests are rejected based on authentication, role, and ownership checks.

## Response Format

Successful API responses follow this structure:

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

- Passwords are hashed using bcrypt.
- JWT authentication protects private endpoints.
- Role-Based Access Control restricts unauthorized operations.
- Parameterized SQL queries help prevent SQL injection.
- Input validation helps maintain data integrity.
- Event ownership is checked before update and delete operations.
- Database transactions help prevent inconsistent booking records.

## Interview Video

**Interview Video:** [Watch the EventHive Interview Video](https://drive.google.com/file/d/1l_1WEJoJmHbj0Kgx_PaOzhABtlFiT8mQ/view?usp=sharing)

## Author

**Tawhid Khan Arnob**

Software Engineering Student  
Daffodil International University

**GitHub:** [Arnob-450](https://github.com/Arnob-450)

---

If you find this project useful, consider giving the repository a ⭐ on GitHub.
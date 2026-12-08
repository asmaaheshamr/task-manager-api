# Task Manager API

A RESTful backend for managing team tasks. Admins create tasks and assign them to team members; members track their own work, update statuses, and tick off checklist items. The API also provides dashboard statistics and Excel reports.

Built with **Node.js, Express, and MongoDB**.

## Features

- Register and log in with a JWT stored in an httpOnly cookie
- Role-based access control (`admin` / `member`)
- Admin accounts are created by passing a secret invite token at registration
- Task CRUD with priority, due date, assignees, and attachments
- Per-task todo checklist, with `progress` and `status` updated automatically
- Members can only see and edit the tasks assigned to them
- Dashboard statistics for admins (all tasks) and for each user (their own tasks)
- Profile image upload (JPEG / PNG only)
- Excel report export: all tasks, and a per-user task summary

## Tech Stack

- Node.js and Express 5
- MongoDB and Mongoose
- JSON Web Tokens (jsonwebtoken) and bcryptjs
- Multer (file uploads)
- ExcelJS (reports)

## Project Structure

```
TaskManager/
├── uploads/            # uploaded images (must exist next to package.json)
├── src/
│   ├── server.js
│   ├── config/         # database connection
│   ├── lib/            # token helper
│   ├── models/         # User, Task
│   ├── middlewares/    # auth, upload
│   ├── controllers/    # business logic
│   └── routes/         # endpoint definitions
├── .env                # not committed
└── package.json
```

## Getting Started

### Prerequisites

- Node.js
- A MongoDB database (local or MongoDB Atlas)

### Installation

```bash
git clone https://github.com/asmaaheshamr/task-manager-api.git
cd task-manager-api
npm install
```

### Environment Variables

Create a `.env` file in the project root (next to `package.json`):

```
PORT=4000
CONN_STRING=<your MongoDB connection string>
JWT_SECRET=<a long random string>
ADMIN_INVITE_TOKEN=<a secret used to register admin accounts>
```

Values are written without quotes and without a trailing semicolon.

### Uploads folder

Create an empty `uploads` folder in the project root (next to `package.json`) if it does not exist. Multer saves uploaded images there.

### Run

```bash
npm run dev
```

The server starts on the port set in `.env` (for example `http://localhost:4000`).

## Authentication

After `register` or `login`, the server sets a cookie named `token` (valid for 2 days). Protected routes read this cookie automatically. When testing with Postman, the cookie is stored and sent for you; after it expires, log in again.

To create an admin account, include `adminInviteToken` in the register body with the same value as `ADMIN_INVITE_TOKEN` in `.env`. Without it, the account is created as `member`.

## API Endpoints

### Auth: `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a user |
| POST | `/login` | Public | Log in |
| GET | `/profile` | Private | Get the logged-in user's profile |
| PUT | `/profile` | Private | Update name, email, or password |
| POST | `/upload-image` | Public | Upload an image (form-data field: `image`) |

### Users: `/api/users`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Admin | List all members with their task counts |
| GET | `/:id` | Private | Get a user by ID |

### Tasks: `/api/tasks`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/dashboard-data` | Admin | Statistics for all tasks |
| GET | `/user-dashboard-data` | Private | Statistics for the logged-in user's tasks |
| GET | `/` | Private | List tasks (admin: all, member: assigned only). Optional `?status=` filter |
| GET | `/:id` | Private | Get a task by ID |
| POST | `/` | Admin | Create a task |
| PUT | `/:id` | Admin or assigned member | Update task details |
| DELETE | `/:id` | Admin | Delete a task |
| PUT | `/:id/status` | Admin or assigned member | Update task status |
| PUT | `/:id/todo` | Admin or assigned member | Update the checklist (progress and status update automatically) |

### Reports: `/api/reports`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/export/tasks` | Admin | Download all tasks as an Excel file |
| GET | `/export/users` | Admin | Download a per-user task summary as an Excel file |

## Request Examples

### Register

`POST /api/auth/register`

```json
{
  "name": "Admin",
  "email": "admin@example.com",
  "password": "StrongPass123",
  "adminInviteToken": "<ADMIN_INVITE_TOKEN>"
}
```

Omit `adminInviteToken` to register a regular member.

### Login

`POST /api/auth/login`

```json
{
  "email": "admin@example.com",
  "password": "StrongPass123"
}
```

Response:

```json
{
  "_id": "...",
  "name": "Admin",
  "email": "admin@example.com",
  "role": "admin",
  "profileImagUrl": null
}
```

### Create a task (admin)

`POST /api/tasks`

```json
{
  "title": "Build Task Manager API",
  "description": "Complete and test the backend features",
  "priority": "High",
  "dueDate": "2026-12-20",
  "assignedTo": ["<member-user-id>"],
  "todoChecklist": [
    { "text": "Create Express routes" },
    { "text": "Test API using Postman" }
  ]
}
```

### Update task status

`PUT /api/tasks/:id/status`

```json
{ "status": "In Progress" }
```

Allowed values: `Pending`, `In Progress`, `Completed`. Setting `Completed` ticks every checklist item and sets `progress` to 100.

### Update the checklist

`PUT /api/tasks/:id/todo`

```json
{
  "todoChecklist": [
    { "text": "Create Express routes", "completed": true },
    { "text": "Test API using Postman", "completed": false }
  ]
}
```

With one of two items done, `progress` becomes `50` and `status` becomes `In Progress`. When all items are done, `status` becomes `Completed`.

### Upload an image

`POST /api/auth/upload-image` (form-data, key `image`, type File)

```json
{ "imageUrl": "http://localhost:4000/uploads/<timestamp>-<file-name>.png" }
```

Only `.jpeg`, `.jpg`, and `.png` files are accepted.

### Dashboard (admin)

`GET /api/tasks/dashboard-data`

```json
{
  "statistics": { "totalTasks": 3, "pendingTasks": 2, "completedTasks": 0, "overdueTasks": 0 },
  "charts": {
    "taskDistribution": { "Pending": 2, "InProgress": 1, "Completed": 0, "All": 3 },
    "taskPriorityLevels": { "Low": 1, "Medium": 0, "High": 2 }
  },
  "recentTasks": []
}
```


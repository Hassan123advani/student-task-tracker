# Student Task Tracker

A full-stack CRUD app for keeping track of university work. Each task has a title, description, priority (Low/Medium/High), due date and status (Pending/Done).

| Layer | Technology | Hosted on |
|---|---|---|
| Frontend | React + Vite (JavaScript, CSS) | Vercel |
| Backend | Node.js + Express REST API | Render |
| Database | Firebase Firestore | Google Cloud |

- **Live app:** https://student-task-tracker-murex.vercel.app
- **Live API:** https://student-task-tracker-api-nyit.onrender.com/api/items (the free server sleeps when unused, so the first request can take up to a minute)

The frontend talks only to the backend API. Only the backend talks to Firestore.

## Features

- Add, edit and delete tasks, with a confirmation before deleting
- Mark a task Done or Pending with one click
- Live count of pending tasks, overdue tasks and what is due in the next 7 days
- Search by title or description, and filter by status, priority, due day or overdue
- Sort by due date, priority, newest or title
- Three views: list, board (drag a card to change its status) and month calendar
- Copy a task, undo a delete, and delete all done tasks at once
- Download the visible tasks as a CSV file for Excel
- Dark mode, quick due dates, and keyboard shortcuts (`N` to add, `/` to search)
- Validation in the form and again on the server
- Loading and error messages, and a layout that works on phones

## Run it locally

You need Node.js 22 or newer and a Firebase project with Firestore enabled.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env
```

In the Firebase console open **Project settings > Service accounts > Generate new private key**. Turn the downloaded file into one line and paste it into `.env` as `FIREBASE_SERVICE_ACCOUNT_BASE64`:

```bash
node -p "require('fs').readFileSync('path/to/key.json').toString('base64')"
```

```bash
npm run dev        # http://localhost:5000
```

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev        # http://localhost:5173
```

## API

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | `/api/items` | 200 | 500 |
| GET | `/api/items/:id` | 200 | 404, 500 |
| POST | `/api/items` | 201 | 400, 500 |
| PUT | `/api/items/:id` (all fields) | 200 | 400, 404, 500 |
| PATCH | `/api/items/:id` (only the fields sent) | 200 | 400, 404, 500 |
| DELETE | `/api/items/:id` | 200 | 404, 500 |

Example body for POST and PUT:

```json
{
  "title": "Database assignment 3",
  "description": "Normalize the schema to 3NF",
  "priority": "High",
  "dueDate": "2026-12-28",
  "status": "Pending"
}
```

Errors are JSON, for example `{ "message": "Task not found" }`. Validation errors also include an `errors` object with one message per field.

To test every endpoint, import `backend/postman/student-task-tracker.postman_collection.json` into Postman and run the collection. It uses the live API; change its `baseUrl` variable to `http://localhost:5000` to test your local server.

## Environment variables

| Where | Name | Purpose |
|---|---|---|
| Backend | `PORT` | Port to listen on (Render sets this) |
| Backend | `CORS_ORIGINS` | Frontend addresses allowed to call the API |
| Backend | `FIREBASE_SERVICE_ACCOUNT_BASE64` | Firebase service account key, base64 encoded |
| Frontend | `VITE_API_URL` | Address of the backend API |

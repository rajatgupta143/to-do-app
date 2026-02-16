# To-Do App

A full-stack todo application with a React frontend and Node.js/Express backend.

## Project Structure

```
├── backend/      # Express REST API with in-memory store
│   ├── server.js
│   └── package.json
├── frontend/     # React UI
│   ├── public/
│   ├── src/
│   └── package.json
└── README.md
```

## Backend API

| Method | Endpoint         | Description          |
|--------|------------------|----------------------|
| GET    | /api/todos       | List all todos       |
| POST   | /api/todos       | Create a new todo    |
| PUT    | /api/todos/:id   | Update a todo        |
| DELETE | /api/todos/:id   | Delete a todo        |

### Todo schema

```json
{
  "id": 1,
  "title": "Buy groceries",
  "completed": false
}
```

## Setup

### Prerequisites

- Node.js >= 16

### Backend

```bash
cd backend
npm install
npm start        # runs on http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
npm start        # runs on http://localhost:3000
```

The frontend proxies API requests to the backend at `localhost:4000`.

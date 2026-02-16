const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// ── In-memory store ────────────────────────────────────────────────
let todos = [];
let nextId = 1;

// ── Routes ─────────────────────────────────────────────────────────

// GET /api/todos – list all todos
app.get("/api/todos", (_req, res) => {
  res.json(todos);
});

// POST /api/todos – create a new todo
app.post("/api/todos", (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "title is required" });
  }

  const todo = { id: nextId++, title: title.trim(), completed: false };
  todos.push(todo);
  res.status(201).json(todo);
});

// PUT /api/todos/:id – update a todo
app.put("/api/todos/:id", (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);

  if (!todo) {
    return res.status(404).json({ error: "todo not found" });
  }

  if (req.body.title !== undefined) {
    if (typeof req.body.title !== "string" || !req.body.title.trim()) {
      return res.status(400).json({ error: "title must be a non-empty string" });
    }
    todo.title = req.body.title.trim();
  }

  if (req.body.completed !== undefined) {
    todo.completed = Boolean(req.body.completed);
  }

  res.json(todo);
});

// DELETE /api/todos/:id – delete a todo
app.delete("/api/todos/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = todos.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "todo not found" });
  }

  todos.splice(index, 1);
  res.status(204).end();
});

// ── Start ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});

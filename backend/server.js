const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// ── In-memory store ────────────────────────────────────────────────
let todos = [];
let nextId = 1;

// ── Helpers ──────────────────────────────────────────────────────────
function resetStore() {
  todos = [];
  nextId = 1;
}

// ── Routes ─────────────────────────────────────────────────────────

// GET /api/todos – list all todos (supports ?completed=true|false filtering)
app.get("/api/todos", (req, res) => {
  const { completed } = req.query;

  if (completed === "true") {
    return res.json(todos.filter((t) => t.completed));
  }
  if (completed === "false") {
    return res.json(todos.filter((t) => !t.completed));
  }

  res.json(todos);
});

// GET /api/todos/stats – return counts
app.get("/api/todos/stats", (_req, res) => {
  const total = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  res.json({ total, completed: completedCount, incomplete: total - completedCount });
});

// POST /api/todos – create a new todo
app.post("/api/todos", (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "title is required" });
  }

  if (title.trim().length > 200) {
    return res.status(400).json({ error: "title must be under 200 characters" });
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
    if (req.body.title.trim().length > 200) {
      return res.status(400).json({ error: "title must be under 200 characters" });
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
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
  });
}

module.exports = { app, resetStore };

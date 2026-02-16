import React, { useEffect, useState, useRef } from "react";
import "./App.css";

const API = "/api/todos";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const editRef = useRef(null);

  // Fetch todos on mount
  useEffect(() => {
    fetch(API)
      .then((r) => r.json())
      .then(setTodos)
      .catch(console.error);
  }, []);

  // Focus the edit input when editingId changes
  useEffect(() => {
    if (editingId !== null && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [editingId]);

  // Add a new todo
  const addTodo = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const todo = await res.json();
    setTodos((prev) => [...prev, todo]);
    setTitle("");
  };

  // Toggle completed
  const toggleTodo = async (id) => {
    const todo = todos.find((t) => t.id === id);
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });
    const updated = await res.json();
    setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  // Delete a todo
  const deleteTodo = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  // Start inline editing
  const startEditing = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.title);
  };

  // Save inline edit
  const saveEdit = async (id) => {
    const trimmed = editText.trim();
    if (!trimmed) {
      cancelEdit();
      return;
    }
    const original = todos.find((t) => t.id === id);
    if (trimmed === original.title) {
      cancelEdit();
      return;
    }
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed }),
    });
    const updated = await res.json();
    setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    setEditingId(null);
    setEditText("");
  };

  // Cancel inline edit
  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  // Handle edit keydown
  const handleEditKeyDown = (e, id) => {
    if (e.key === "Enter") {
      saveEdit(id);
    } else if (e.key === "Escape") {
      cancelEdit();
    }
  };

  // Clear all completed todos
  const clearCompleted = async () => {
    const completedTodos = todos.filter((t) => t.completed);
    await Promise.all(
      completedTodos.map((t) => fetch(`${API}/${t.id}`, { method: "DELETE" }))
    );
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const total = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const remaining = total - completedCount;

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  return (
    <div className="app">
      <header className="header">
        <h1>To-Do</h1>
        <p className="subtitle">
          {total === 0
            ? "No tasks yet — add one below"
            : `${remaining} task${remaining !== 1 ? "s" : ""} remaining`}
        </p>
      </header>

      <form className="add-form" onSubmit={addTodo}>
        <input
          className="add-input"
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button className="add-btn" type="submit">
          Add
        </button>
      </form>

      {total > 0 && (
        <>
          <div className="stats-banner">
            <div className="stat">
              <span className="stat-value">{total}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-value stat-completed">{completedCount}</span>
              <span className="stat-label">Done</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-value stat-remaining">{remaining}</span>
              <span className="stat-label">Left</span>
            </div>
          </div>

          <div className="filter-bar">
            {["all", "active", "completed"].map((f) => (
              <button
                key={f}
                className={`filter-btn${filter === f ? " active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </>
      )}

      <ul className="todo-list">
        {filteredTodos.map((todo) => (
          <li key={todo.id} className={`todo-item${todo.completed ? " completed" : ""}`}>
            <button
              className="toggle-btn"
              onClick={() => toggleTodo(todo.id)}
              aria-label={todo.completed ? "Mark incomplete" : "Mark complete"}
            >
              <span className="checkmark">{todo.completed ? "✓" : ""}</span>
            </button>

            {editingId === todo.id ? (
              <input
                ref={editRef}
                className="edit-input"
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onBlur={() => saveEdit(todo.id)}
                onKeyDown={(e) => handleEditKeyDown(e, todo.id)}
              />
            ) : (
              <span
                className="todo-title"
                onDoubleClick={() => startEditing(todo)}
                onClick={() => startEditing(todo)}
                title="Click to edit"
              >
                {todo.title}
              </span>
            )}

            <button
              className="delete-btn"
              onClick={() => deleteTodo(todo.id)}
              aria-label="Delete todo"
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {completedCount > 0 && (
        <button className="clear-completed-btn" onClick={clearCompleted}>
          Clear completed ({completedCount})
        </button>
      )}
    </div>
  );
}

export default App;

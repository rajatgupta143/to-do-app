import React, { useEffect, useState } from "react";
import "./App.css";

const API = "/api/todos";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");

  // Fetch todos on mount
  useEffect(() => {
    fetch(API)
      .then((r) => r.json())
      .then(setTodos)
      .catch(console.error);
  }, []);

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

  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <div className="app">
      <header className="header">
        <h1>To-Do</h1>
        <p className="subtitle">
          {todos.length === 0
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

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={`todo-item${todo.completed ? " completed" : ""}`}>
            <button
              className="toggle-btn"
              onClick={() => toggleTodo(todo.id)}
              aria-label={todo.completed ? "Mark incomplete" : "Mark complete"}
            >
              <span className="checkmark">{todo.completed ? "✓" : ""}</span>
            </button>
            <span className="todo-title">{todo.title}</span>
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
    </div>
  );
}

export default App;

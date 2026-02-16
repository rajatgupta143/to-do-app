const request = require("supertest");
const { app, resetStore } = require("./server");

beforeEach(() => {
  resetStore();
});

// ── Helper ──────────────────────────────────────────────────────────
function createTodo(title = "Test todo") {
  return request(app).post("/api/todos").send({ title });
}

// ── Stats endpoint ──────────────────────────────────────────────────
describe("GET /api/todos/stats", () => {
  it("returns zeros when there are no todos", async () => {
    const res = await request(app).get("/api/todos/stats");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 0, completed: 0, incomplete: 0 });
  });

  it("counts incomplete todos", async () => {
    await createTodo("A");
    await createTodo("B");

    const res = await request(app).get("/api/todos/stats");
    expect(res.body).toEqual({ total: 2, completed: 0, incomplete: 2 });
  });

  it("counts a mix of completed and incomplete todos", async () => {
    const { body: todo } = await createTodo("A");
    await createTodo("B");
    await createTodo("C");

    // Mark first todo as completed
    await request(app).put(`/api/todos/${todo.id}`).send({ completed: true });

    const res = await request(app).get("/api/todos/stats");
    expect(res.body).toEqual({ total: 3, completed: 1, incomplete: 2 });
  });

  it("counts all completed todos", async () => {
    const { body: t1 } = await createTodo("A");
    const { body: t2 } = await createTodo("B");

    await request(app).put(`/api/todos/${t1.id}`).send({ completed: true });
    await request(app).put(`/api/todos/${t2.id}`).send({ completed: true });

    const res = await request(app).get("/api/todos/stats");
    expect(res.body).toEqual({ total: 2, completed: 2, incomplete: 0 });
  });
});

// ── Input validation ────────────────────────────────────────────────
describe("POST /api/todos – title validation", () => {
  it("rejects missing title", async () => {
    const res = await request(app).post("/api/todos").send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it("rejects empty string title", async () => {
    const res = await request(app).post("/api/todos").send({ title: "" });
    expect(res.status).toBe(400);
  });

  it("rejects whitespace-only title", async () => {
    const res = await request(app).post("/api/todos").send({ title: "   " });
    expect(res.status).toBe(400);
  });

  it("rejects title over 200 characters", async () => {
    const longTitle = "a".repeat(201);
    const res = await request(app).post("/api/todos").send({ title: longTitle });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/200/);
  });

  it("accepts title of exactly 200 characters", async () => {
    const title = "a".repeat(200);
    const res = await request(app).post("/api/todos").send({ title });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe(title);
  });

  it("accepts a valid title", async () => {
    const res = await createTodo("Buy milk");
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Buy milk");
    expect(res.body.completed).toBe(false);
  });
});

describe("PUT /api/todos/:id – title validation", () => {
  it("rejects empty string title", async () => {
    const { body: todo } = await createTodo("Original");
    const res = await request(app)
      .put(`/api/todos/${todo.id}`)
      .send({ title: "" });
    expect(res.status).toBe(400);
  });

  it("rejects whitespace-only title", async () => {
    const { body: todo } = await createTodo("Original");
    const res = await request(app)
      .put(`/api/todos/${todo.id}`)
      .send({ title: "   " });
    expect(res.status).toBe(400);
  });

  it("rejects title over 200 characters", async () => {
    const { body: todo } = await createTodo("Original");
    const longTitle = "b".repeat(201);
    const res = await request(app)
      .put(`/api/todos/${todo.id}`)
      .send({ title: longTitle });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/200/);
  });

  it("accepts title of exactly 200 characters", async () => {
    const { body: todo } = await createTodo("Original");
    const title = "b".repeat(200);
    const res = await request(app)
      .put(`/api/todos/${todo.id}`)
      .send({ title });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe(title);
  });

  it("allows updating only completed without title validation", async () => {
    const { body: todo } = await createTodo("Keep this");
    const res = await request(app)
      .put(`/api/todos/${todo.id}`)
      .send({ completed: true });
    expect(res.status).toBe(200);
    expect(res.body.completed).toBe(true);
    expect(res.body.title).toBe("Keep this");
  });
});

// ── Filtering ───────────────────────────────────────────────────────
describe("GET /api/todos – filtering", () => {
  beforeEach(async () => {
    // Create 3 todos, mark first as completed
    const { body: t1 } = await createTodo("Done task");
    await createTodo("Pending task 1");
    await createTodo("Pending task 2");
    await request(app).put(`/api/todos/${t1.id}`).send({ completed: true });
  });

  it("returns all todos without filter", async () => {
    const res = await request(app).get("/api/todos");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it("returns only completed todos with ?completed=true", async () => {
    const res = await request(app).get("/api/todos?completed=true");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].completed).toBe(true);
    expect(res.body[0].title).toBe("Done task");
  });

  it("returns only incomplete todos with ?completed=false", async () => {
    const res = await request(app).get("/api/todos?completed=false");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    res.body.forEach((todo) => {
      expect(todo.completed).toBe(false);
    });
  });

  it("returns all todos for unrecognized completed value", async () => {
    const res = await request(app).get("/api/todos?completed=maybe");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });
});

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const app = require("../src/server");

let server;
let baseUrl;

before(async () => {
    server = createServer(app);

    await new Promise((resolve) => {
        server.listen(0, "127.0.0.1", resolve);
    });

    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
});

test("TaskFlow API endpoints", async () => {
    // Health check
    let response = await fetch(`${baseUrl}/health`);
    assert.equal(response.status, 200);

    let data = await response.json();
    assert.equal(data.status, "healthy");
    assert.equal(data.application, "TaskFlow");

    // Get existing tasks
    response = await fetch(`${baseUrl}/tasks`);
    assert.equal(response.status, 200);

    data = await response.json();
    assert.equal(data.length, 2);

    // Reject task without title
    response = await fetch(`${baseUrl}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
    });
    assert.equal(response.status, 400);

    // Create task
    response = await fetch(`${baseUrl}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Test Jenkins Pipeline" })
    });
    assert.equal(response.status, 201);

    const task = await response.json();
    assert.equal(task.title, "Test Jenkins Pipeline");
    assert.equal(task.completed, false);

    // Update task
    response = await fetch(`${baseUrl}/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: true })
    });
    assert.equal(response.status, 200);

    data = await response.json();
    assert.equal(data.completed, true);

    // Delete task
    response = await fetch(`${baseUrl}/tasks/${task.id}`, {
        method: "DELETE"
    });
    assert.equal(response.status, 200);

    // Verify task is deleted
    response = await fetch(`${baseUrl}/tasks`);
    data = await response.json();

    assert.equal(data.some(t => t.id === task.id), false);
});

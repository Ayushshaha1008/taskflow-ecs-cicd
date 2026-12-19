
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

let tasks = [
    { id: 1, title: "Learn AWS ECS", completed: false },
    { id: 2, title: "Build Jenkins Pipeline", completed: false }
];

// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        application: "TaskFlow"
    });
});

// Get all tasks
app.get("/tasks", (req, res) => {
    res.json(tasks);
});

// Create a task
app.post("/tasks", (req, res) => {
    const { title } = req.body;

    if (!title) {
        return res.status(400).json({ error: "Title is required" });
    }

    const task = {
        id: Date.now(),
        title,
        completed: false
    };

    tasks.push(task);
    res.status(201).json(task);
});

// Update a task
app.put("/tasks/:id", (req, res) => {
    const task = tasks.find(t => t.id === Number(req.params.id));

    if (!task) {
        return res.status(404).json({ error: "Task not found" });
    }

    task.completed = req.body.completed;
    res.json(task);
});

// Delete a task
app.delete("/tasks/:id", (req, res) => {
    tasks = tasks.filter(t => t.id !== Number(req.params.id));
    res.json({ message: "Task deleted" });
});
// Start the server only when this file is run directly
if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`TaskFlow running on port ${PORT}`);
    });
}

module.exports = app;

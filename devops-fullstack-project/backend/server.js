const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const client = require("prom-client");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const Task = mongoose.model("Task", {
  name: String
});

const counter = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP Requests"
});

app.get("/tasks", async (req, res) => {
  counter.inc();
  const tasks = await Task.find();
  res.json(tasks);
});

app.post("/tasks", async (req, res) => {
  counter.inc();
  const task = new Task({ name: req.body.name });
  await task.save();
  res.json(task);
});

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});

app.listen(5000, () => console.log("Server running on port 5000"));
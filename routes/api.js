"use strict";

const { randomUUID } = require("crypto");

const users = [];
const exercises = [];

module.exports = function (app) {

  // CREATE USER
  app.post("/api/users", (req, res) => {
    const username = req.body.username;

    const user = {
      username,
      _id: randomUUID()
    };

    users.push(user);
    res.json(user);
  });

  // GET ALL USERS
  app.get("/api/users", (req, res) => {
    res.json(users);
  });

  // ADD EXERCISE
  app.post("/api/users/:_id/exercises", (req, res) => {
    const user = users.find(u => u._id === req.params._id);
    if (!user) return res.json({ error: "User not found" });

    const description = req.body.description;
    const duration = Number(req.body.duration);

    let date = req.body.date
      ? new Date(req.body.date)
      : new Date();

    if (date.toString() === "Invalid Date") {
      date = new Date();
    }

    const exercise = {
      userId: user._id,
      description,
      duration,
      date: date.toDateString()
    };

    exercises.push(exercise);

    res.json({
      username: user.username,
      description,
      duration,
      date: exercise.date,
      _id: user._id
    });
  });

  // GET LOGS
  app.get("/api/users/:_id/logs", (req, res) => {
    const user = users.find(u => u._id === req.params._id);
    if (!user) return res.json({ error: "User not found" });

    let log = exercises.filter(e => e.userId === user._id);

    const { from, to, limit } = req.query;

    if (from) {
      const fromDate = new Date(from);
      log = log.filter(e => new Date(e.date) >= fromDate);
    }

    if (to) {
      const toDate = new Date(to);
      log = log.filter(e => new Date(e.date) <= toDate);
    }

    if (limit) {
      log = log.slice(0, Number(limit));
    }

    res.json({
      username: user.username,
      count: log.length,
      _id: user._id,
      log: log.map(e => ({
        description: e.description,
        duration: e.duration,
        date: e.date
      }))
    });
  });

};

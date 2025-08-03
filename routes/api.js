const express = require("express");
const router = express.Router();
const User = require("../models/user");

// POST: Create a new user
router.post("/", async (req, res) => {
  const { username } = req.body;
  const user = new User({ username });
  await user.save();
  res.json({ username: user.username, _id: user._id });
});

// GET: All users
router.get("/", async (req, res) => {
  const users = await User.find({}, "username _id");
  res.json(users);
});

// POST: Add exercise
router.post("/:id/exercises", async (req, res) => {
  const { description, duration, date } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  const exercise = {
    description,
    duration: parseInt(duration),
    date: date ? new Date(date).toDateString() : new Date().toDateString(),
  };

  user.log.push(exercise);
  await user.save();

  res.json({
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date,
    _id: user._id,
  });
});

// GET: Exercise logs
router.get("/:id/logs", async (req, res) => {
  const { from, to, limit } = req.query;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  let log = [...user.log];

  if (from) {
    const fromDate = new Date(from);
    log = log.filter((e) => new Date(e.date) >= fromDate);
  }
  if (to) {
    const toDate = new Date(to);
    log = log.filter((e) => new Date(e.date) <= toDate);
  }
  if (limit) {
    log = log.slice(0, parseInt(limit));
  }

  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log: log.map(({ description, duration, date }) => ({
      description,
      duration,
      date,
    })),
  });
});

module.exports = router;

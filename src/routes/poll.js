const express = require("express");
const Poll = require("../models/Poll");
const { auth, isTeacher, isStudent } = require("../middleware/auth");

const router = express.Router();

// Create Poll (Teacher only)
router.post("/polls", auth, isTeacher, async (req, res) => {
  try {
    const { question, options } = req.body;
    const poll = new Poll({
      question,
      options: options.map(opt => ({ text: opt, votes: [] })),
      createdBy: req.user.id,
    });
    await poll.save();
    res.json({ message: "Poll created", poll });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all polls
router.get("/polls", auth, async (req, res) => {
  const polls = await Poll.find().populate("createdBy", "firstName lastName");
  res.json(polls);
});

// Get single poll
router.get("/polls/:id", auth, async (req, res) => {
  const poll = await Poll.findById(req.params.id).populate("createdBy", "firstName lastName");
  if (!poll) return res.status(404).json({ error: "Poll not found" });
  res.json(poll);
});

// Vote on a poll (Student only)
router.post("/polls/:id/vote", auth, isStudent, async (req, res) => {
  try {
    const { option } = req.body;
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ error: "Poll not found" });

    // Check if student already voted
    if (poll.options.some(opt => opt.votes.find(v => v.student.toString() === req.user.id))) {
      return res.status(400).json({ error: "You already voted in this poll" });
    }

    // Add vote to selected option
    const pollOption = poll.options.find(opt => opt.text === option);
    if (!pollOption) return res.status(400).json({ error: "Invalid option" });

    pollOption.votes.push({ student: req.user.id });
    await poll.save();

    res.json({ message: "Vote recorded" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Poll results
router.get("/polls/:id/results", auth, async (req, res) => {
  const poll = await Poll.findById(req.params.id);
  if (!poll) return res.status(404).json({ error: "Poll not found" });

  const results = poll.options.map(opt => ({
    text: opt.text,
    votesCount: opt.votes.length,
  }));

  res.json({ question: poll.question, results });
});

module.exports = router;

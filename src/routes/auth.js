const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");

const router = express.Router();

// Helper: generate token
function generateToken(id, role) {
  return jwt.sign({ id, role }, "Poll123system", { expiresIn: "1h" });
}

// Teacher Signup
router.post("/auth/teacher/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const teacher = new Teacher({ firstName, lastName, email, password: hashed });
    await teacher.save();

    const token = generateToken(teacher._id, "teacher");
    res.cookie("token", token, { httpOnly: true, secure: false });
    res.json({ message: "Teacher signup successful" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Student Signup
router.post("/auth/student/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const student = new Student({ firstName, lastName, email, password: hashed });
    await student.save();

    const token = generateToken(student._id, "student");
    res.cookie("token", token, { httpOnly: true, secure: false });
    res.json({ message: "Student signup successful" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login (works for both)
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!role) return res.status(400).json({ error: "Role required (teacher/student)" });

    const Model = role === "teacher" ? Teacher : Student;
    const user = await Model.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = generateToken(user._id, role);
    res.cookie("token", token, { httpOnly: true, secure: false });
    res.json({ message: "Login successful", role });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Logout
router.post("/auth/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

module.exports = router;

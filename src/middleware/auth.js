const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  try {
    const token = req.cookies.token || req.headers["authorization"];
    if (!token) return res.status(401).json({ error: "No token, access denied" });

    const decoded = jwt.verify(token,"Poll123system");
    req.user = decoded; // { id, role }
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
}

function isTeacher(req, res, next) {
  if (req.user.role !== "teacher") return res.status(403).json({ error: "Teacher access only" });
  next();
}

function isStudent(req, res, next) {
  if (req.user.role !== "student") return res.status(403).json({ error: "Student access only" });
  next();
}

module.exports = { auth, isTeacher, isStudent };

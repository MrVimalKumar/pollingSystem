const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const pollRoutes = require("./routes/poll");

const app = express();

// Middleware
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api", authRoutes);
app.use("/api", pollRoutes);

// Connect DB & start server
mongoose.connect("mongodb+srv://DevTinder:Vimal..00@devtinder.gqufdpj.mongodb.net/devTinder")
  .then(() => {
    console.log("MongoDB Connected");
    app.listen(3333, () => console.log("Server running on http://localhost:3333"));
  })
  .catch(err => console.error("DB connection error:", err));

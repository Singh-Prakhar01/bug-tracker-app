const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

//  Middleware
app.use(cors());
app.use(express.json());

//  Routes
const authRoutes = require("./routes/authRoutes");
const bugRoutes = require("./routes/bugRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/bugs", bugRoutes);

//  Test route
app.post("/test", (req, res) => {
  res.send("Test working");
});

app.get("/", (req, res) => {
  res.send("Backend working!");
});

//  MongoDB connection (clean + safer)
mongoose.connect(
  "mongodb+srv://..."
  // use your mongodb account
)
.then(() => console.log("DB connected"))
.catch((err) => console.log("DB error:", err));

//  Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
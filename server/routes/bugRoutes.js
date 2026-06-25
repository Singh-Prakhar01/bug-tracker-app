const express = require("express");
const router = express.Router();
const Bug = require("../models/Bug");
const auth = require("../middleware/auth");

//  CREATE BUG
router.post("/", auth, async (req, res) => {
  try {
    const bug = new Bug({
      ...req.body,
      user: req.user.id
    });

    await bug.save();
    res.json(bug);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//  GET ALL BUGS (SHARED VIEW LIKE JIRA)
router.get("/", auth, async (req, res) => {
  try {
    const bugs = await Bug.find()
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.json(bugs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//  UPDATE BUG STATUS / DATA
router.put("/:id", auth, async (req, res) => {
  try {
    const bug = await Bug.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate("assignedTo", "name email");

    res.json(bug);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//  DELETE BUG
router.delete("/:id", auth, async (req, res) => {
  try {
    await Bug.findByIdAndDelete(req.params.id);
    res.json({ message: "Bug deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//  ASSIGN / UNASSIGN USER
router.put("/assign/:id", auth, async (req, res) => {
  try {
    const { userId } = req.body;

    const bug = await Bug.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo: userId || null // 🔥 handles unassign
      },
      { new: true }
    ).populate("assignedTo", "name email");

    res.json(bug);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
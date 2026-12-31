const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Bug = require("../models/Bug");

function getAllowedBugUpdates(body) {
  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, "title")) {
    updates.title = body.title;
  }

  if (Object.prototype.hasOwnProperty.call(body, "description")) {
    updates.description = body.description;
  }

  if (Object.prototype.hasOwnProperty.call(body, "severity")) {
    updates.severity = body.severity;
  }

  if (Object.prototype.hasOwnProperty.call(body, "status")) {
    updates.status = body.status;
  }

  return updates;
}

// GET - View all bugs
router.get("/", async (req, res) => {
  try {
    const bugs = await Bug.find().sort({ createdAt: -1 });
    res.json(bugs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST - Add a bug
router.post("/", async (req, res) => {
  try {
    const bug = await Bug.create({
      title: req.body.title,
      description: req.body.description,
      severity: req.body.severity,
      status: req.body.status,
      createdBy: req.userId
    });
    res.status(201).json(bug);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT - Update a bug
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid bug ID" });
    }

    const updates = getAllowedBugUpdates(req.body);

    const claimedBug = await Bug.findOneAndUpdate(
      { _id: req.params.id, createdBy: null },
      { $set: { ...updates, createdBy: req.userId } },
      { returnDocument: "after", runValidators: true }
    );

    if (claimedBug) {
      return res.json(claimedBug);
    }

    const ownedBug = await Bug.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.userId },
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    if (ownedBug) {
      return res.json(ownedBug);
    }

    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({ message: "Bug not found" });
    }

    return res.status(403).json({
      message: "You can only update your own bugs"
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE - Delete a bug
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid bug ID" });
    }

    const existingBug = await Bug.findById(req.params.id);

    if (!existingBug) {
      return res.status(404).json({ message: "Bug not found" });
    }

    if (!existingBug.createdBy) {
      return res.status(403).json({
        message: "Legacy bugs must be claimed before they can be deleted"
      });
    }

    if (existingBug.createdBy.toString() !== req.userId) {
      return res.status(403).json({
        message: "You can only delete your own bugs"
      });
    }

    await Bug.findByIdAndDelete(req.params.id);

    res.json({ message: "Bug deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
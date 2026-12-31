const mongoose = require("mongoose");

const bugSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Bug title is required"],
      minlength: [3, "Title must contain at least 3 characters"],
      maxlength: [80, "Title cannot exceed 80 characters"],
      trim: true
    },

    description: {
      type: String,
      required: [true, "Bug description is required"],
      minlength: [10, "Description must contain at least 10 characters"],
      maxlength: [500, "Description cannot exceed 500 characters"],
      trim: true
    },

    severity: {
      type: String,
      enum: ["High", "Medium", "Low"],
      required: [true, "Severity is required"]
    },

    status: {
      type: String,
      enum: ["Open", "Resolved"],
      default: "Open"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: undefined
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bug", bugSchema);
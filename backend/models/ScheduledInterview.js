const mongoose = require("mongoose");

const roundSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    questionCount: { type: Number, default: 0 },
  },
  { _id: false }
);

const scheduledInterviewSchema = new mongoose.Schema(
  {
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String },
    scheduledAt: { type: Date },
    rounds: [roundSchema],
    notes: { type: String },
    status: {
      type: String,
      enum: ["scheduled", "in_progress", "completed"],
      default: "scheduled",
    },
    session: { type: mongoose.Schema.Types.ObjectId, ref: "Session" },
    currentRoundIndex: { type: Number, default: 0 },
    currentQuestionIndex: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ScheduledInterview", scheduledInterviewSchema);

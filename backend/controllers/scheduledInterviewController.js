const ScheduledInterview = require("../models/ScheduledInterview");

// @desc    Create a scheduled interview
// @route   POST /api/sessions/scheduled
// @access  Private (admin in UI)
exports.createScheduledInterview = async (req, res) => {
  try {
    const { candidate, role, scheduledAt, rounds, notes, status } = req.body;

    if (!candidate || !rounds || !rounds.length) {
      return res.status(400).json({ message: "Candidate and at least one round are required" });
    }

    const totalQuestions = (rounds || []).reduce(
      (sum, r) => sum + (Number(r.questionCount) || 0),
      0
    );

    const doc = await ScheduledInterview.create({
      candidate,
      role,
      scheduledAt,
      rounds,
      notes,
      status: status || "scheduled",
      totalQuestions,
    });

    res.status(201).json(doc);
  } catch (err) {
    console.error("createScheduledInterview error", err);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get scheduled interviews
//          If `candidate` query param is provided, filter by that candidate id.
//          Otherwise, return all scheduled interviews (used by admin UI).
// @route   GET /api/sessions/scheduled
// @access  Public (UI-level access control)
exports.getScheduledInterviews = async (req, res) => {
  try {
    const { candidate } = req.query;

    const filter = candidate ? { candidate } : {};

    const docs = await ScheduledInterview.find(filter)
      .sort({ scheduledAt: 1 })
      .populate("candidate", "name email");

    res.json(docs);
  } catch (err) {
    console.error("getScheduledInterviews error", err);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Update a scheduled interview
// @route   PUT /api/sessions/scheduled/:id
// @access  Private (admin in UI)
exports.updateScheduledInterview = async (req, res) => {
  try {
    const {
      candidate,
      role,
      scheduledAt,
      rounds,
      notes,
      status,
      currentRoundIndex,
      currentQuestionIndex,
      session,
    } = req.body;

    const update = {
      candidate,
      role,
      scheduledAt,
      rounds,
      notes,
      status,
      currentRoundIndex,
      currentQuestionIndex,
    };

    // Persist the linked realtime interview session if provided so we can later
    // mark this scheduled interview as completed when that session ends.
    if (session) {
      update.session = session;
    }

    if (Array.isArray(rounds)) {
      update.totalQuestions = rounds.reduce(
        (sum, r) => sum + (Number(r.questionCount) || 0),
        0
      );
    }

    const doc = await ScheduledInterview.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    );

    if (!doc) {
      return res.status(404).json({ message: "Scheduled interview not found" });
    }

    res.json(doc);
  } catch (err) {
    console.error("updateScheduledInterview error", err);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Delete a scheduled interview
// @route   DELETE /api/sessions/scheduled/:id
// @access  Private (admin in UI)
exports.deleteScheduledInterview = async (req, res) => {
  try {
    const doc = await ScheduledInterview.findByIdAndDelete(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: "Scheduled interview not found" });
    }
    res.json({ success: true });
  } catch (err) {
    console.error("deleteScheduledInterview error", err);
    res.status(500).json({ message: "Server error" });
  }
};

const Session =  require("../models/Session");
const Question = require("../models/Question");
const ScheduledInterview = require("../models/ScheduledInterview");

//@desc     Create a new session and linked questions
//@route    POST  /api/sessions/create
//@access   Private
//CreatedBy Ayan Yadav

exports.createSession = async (req,res) => {
  try {
    const { role, experience , topicsToFocus, description, questions } = req.body;
    const userId = req.user._id;
    console.log(req.user);

    const session = await Session.create({
      user : userId,
      role,
      experience,
      topicsToFocus,
      description
    });

    const questionDocs = await Promise.all(
      questions.map(async (q) => {
        const question = await Question.create({
          session: session._id,
          question : q.question,
          answer : q.answer
        });
        return question._id;
      })
    );

    session.questions = questionDocs;
    await session.save();

    res.status(201).json({ success : true , session});
  }
  catch (err){
    res.status(500).json({ success : false,  message : "Server Error"});
  }
};

//@desc     Get all sessions for the logged-in user
//@route    GET /api/sessions/my-sessions
//@access   Private
//CreatedBy Ayan Yadav

exports.getMySessions = async (req,res) => {
  try {
    const sessions = await Session.find({ user : req.user.id })
    .sort({ createdAt : -1})
    .populate("questions")
    res.status(200).json(sessions);
  }
  catch (err){
    res.status(500).json({ success : false,  message : "Server Error"});
  }
};

//@desc     Get a session by ID with populated questions
//@route    GET /api/sessions/:id
//@access   Private
//CreatedBy Ayan Yadav

exports.getSessionById = async (req,res) => {
  try {
    const session = await Session.findById(req.params.id)
    .populate({
      path : "questions",
      options: { sort : {isPinned: -1, createdAt: 1} },
    })
    .exec(); //optional

    if(!session) return res.status(404).json({ success : false , message : "Session not found" });
    res.status(200).json({ session });
  }
  catch (err){
    res.status(500).json({ success : false,  message : "Server Error"});
  }
};

//@desc     Delete a session and its questions
//@route    DELETE /api/sessions/:id
//@access   Private
//CreatedBy Ayan Yadav

exports.deleteSession = async (req,res) => {
  try {
    const session = await Session.findById(req.params.id);
    if(!session) return res.status(404).json({ success : false , message : "Session not Found" });

    if(session.user.toString() !== req.user.id) {
      return res.status(401).json({ success : false , message : "Not authorized to delete this session " });
    }

    await Question.deleteMany({ session : session._id});

    await session.deleteOne();
    res.status(200).json({ success : true , message : "Session deleted successfully" });
  }
  catch (err){
    res.status(500).json({ success : false,  message : "Server Error"});
  }
};

// @desc     Start a new interview session
// @route    POST  /api/sessions/start-interview
// @access   Private
exports.startInterviewSession = async (req, res) => {
  try {
    const { role, experience, description, questions } = req.body;
    const userId = req.user._id;
    const session = await Session.create({
      user: userId,
      role,
      experience,
      description,
      type: "interview"
    });

    const questionDocs = await Promise.all(
      questions.map(async (q) => {
        const question = await Question.create({
          session: session._id,
          question: q.question,
          answer: q.answer
        });
        return question._id;
      })
    );

    session.questions = questionDocs;
    await session.save();

    res.status(201).json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc     Save an answer to an interview question
// @route    POST /api/sessions/:id/answer
// @access   Private
exports.saveInterviewAnswer = async (req, res) => {
  try {
    const { questionId, answer, method, transcript } = req.body;
    const session = await Session.findById(req.params.id);
    if (!session || session.type !== "interview") {
      return res.status(404).json({ success: false, message: "Interview session not found" });
    }
    session.answers.push({ questionId, answer, method, transcript });
    await session.save();
    res.status(200).json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc     End interview session and save summary
// @route    POST /api/sessions/:id/end-interview
// @access   Private
exports.endInterviewSession = async (req, res) => {
  try {
    const { summary, strengths, weaknesses } = req.body;
    const sessionId = req.params.id;
    const session = await Session.findById(sessionId);
    if (!session || session.type !== "interview") {
      return res.status(404).json({ success: false, message: "Interview session not found" });
    }
    session.summary = summary;
    session.strengths = strengths;
    session.weaknesses = weaknesses;
    await session.save();

    // If this interview came from a scheduled interview, mark it as completed for admin view
    try {
      await ScheduledInterview.findOneAndUpdate(
        { session: sessionId },
        { $set: { status: "completed" } }
      );
    } catch (e) {
      // Log and continue; completion of scheduled marker should not break main flow
      console.error("Failed to mark scheduled interview as completed", e);
    }

    res.status(200).json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc     Get all interview sessions for the logged-in user
// @route    GET /api/sessions/my-interviews
// @access   Private
exports.getMyInterviewSessions = async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user.id, type: "interview" })
      .sort({ createdAt: -1 })
      .populate("questions");
    res.status(200).json(sessions);
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
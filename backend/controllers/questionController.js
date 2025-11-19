const Question = require("../models/Question");
const Session = require("../models/Session");

//@desc         Add addtional question to an existing session
//@route        POST /api/question/add
//@access       Private
//@createdBy    Ayan Yadav

exports.addQuestionToSession = async (req,res) => {
    try{
        const { sessionId, questions } = req.body;

        if(!sessionId || !questions || !Array.isArray(questions)) {
            return res.status(400).json({ msg: "Invalid input data" });
        }

        const session = await Session.findById(sessionId);

        if(!session) {
            return res.status(404).json({ msg: "Session not found" });
        }

        const createdQuestions = await Question.insertMany(
            questions.map((q) => ({
                session : sessionId,
                question : q.question,
                answer : q.answer,
            }))
        );

        session.questions.push(...createdQuestions.map((q) => q._id));
        await session.save();

        res.status(200).json({ success : true , session });
    }
    catch (err) {
        res.status(500).json({ success : false , message : "Server Error" });
    }
}

//@desc         Pin or unpin a question
//@route        POST /api/question/:id/pin
//@access       Private
//@createdBy    Ayan Yadav

exports.togglePinQuestion = async (req,res) => {
    try {
        const question = await Question.findById(req.params.id);

        if(!question) {
            return res.status(404).json({ message: "Question not found" });
        }

        question.isPinned = !question.isPinned;
        await question.save();

        res.status(200).json({ success : true , question });
    }
    catch (err) {
        res.status(500).json({ success : false , message : "Server Error" });
    }
}

//@desc         add or update a note to the selected question
//@route        POST /api/question/:id/note
//@access       Private
//@createdBy    Ayan Yadav

exports.updateQuestionNote = async (req,res) => {
    try {
        const { note } = req.body;
        const question = await Question.findById(req.params.id);
        if(!question){
            return res.status(404).json({ message: "Question not found" });
        }
        question.note = note || "";
        await question.save();
        res.status(200).json({ success : true , question });
    }
    catch (err){
        res.status(500).json({ success : false , message : "Server Error" });
    }
}
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { questionAnswerPrompt, conceptExplainerPrompt, interviewSummaryPrompt } = require("../utils/prompts");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Utility to call Gemini
const callGemini = async (prompt) => {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
};

//@desc     Generate questions for a session
//@route    POST /api/ai/generate-questions
//access    Private
//CreatedBy Ayan Yadav

exports.generateInterviewQuestions = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, numberOfQuestions } = req.body;

    if (!role || !experience || !topicsToFocus || !numberOfQuestions) {
      return res.status(400).json({ success: false, message: "Missing required fields." });
    }

    const prompt = questionAnswerPrompt(role, experience, topicsToFocus, numberOfQuestions);
    const output = await callGemini(prompt);

    const cleanedText = output
      .replace(/^```json\s*/, "")
      .replace(/```$/, "")
      .trim();

    const data = JSON.parse(cleanedText);

    res.status(200).json({ success: true, result: data });
  } catch (err) {
    console.error("Gemini Error:", err.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


//@desc     Generate questions for a session
//@route    POST /api/ai/generate-explanation
//access    Private
//CreatedBy Ayan Yadav

exports.generateConceptExplanation = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ success: false, message: "Question is required." });
    }

    const prompt = conceptExplainerPrompt(question);
    const output = await callGemini(prompt);

    const cleanedText = output
    .replace(/^```json\s*/, "")  // Remove opening ```json
    .replace(/```$/, "")          // Remove closing ```
    .trim();

// Parse JSON string to JS object/array
    const data = JSON.parse(cleanedText);

    res.status(200).json({ success: true, result: data });

  } catch (err) {
    console.error("Gemini Error:", err.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// @desc     Generate interview summary, strengths, and weaknesses
// @route    POST /api/ai/interview-summary
// @access   Private
exports.generateInterviewSummary = async (req, res) => {
  try {
    const { questionsAndAnswers } = req.body;
    if (!questionsAndAnswers || !Array.isArray(questionsAndAnswers)) {
      return res.status(400).json({ success: false, message: "Missing or invalid questionsAndAnswers." });
    }
    const prompt = interviewSummaryPrompt(questionsAndAnswers);
    const output = await callGemini(prompt);
    const cleanedText = output
      .replace(/^```json\s*/, "")
      .replace(/```$/, "")
      .trim();
    const data = JSON.parse(cleanedText);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    console.error("Gemini Error:", err.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


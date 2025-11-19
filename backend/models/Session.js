const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  user : {type : mongoose.Schema.Types.ObjectId , ref : "User"},
  role : {type : String , required : true},
  experience : {type : String , required : true},
  description : String,
  questions : [{type : mongoose.Schema.Types.ObjectId, ref : "Question"}],
  // Interview-specific fields
  type: { type: String, enum: ["regular", "interview"], default: "regular" },
  answers: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
    answer: String,
    method: { type: String, enum: ["text", "speech"] },
    transcript: String // for speech answers
  }],
  summary: String,
  strengths: [String],
  weaknesses: [String],
},{timestamps : true});

module.exports = mongoose.model("Session",sessionSchema);
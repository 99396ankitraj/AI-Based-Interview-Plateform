// utils/prompts.js

const questionAnswerPrompt = (role, experience, topicsToFocus, numberOfQuestions) => (`
You are an AI trained to generate technical interview questions and answers.

Role: ${role}
Experience Level: ${experience}
Topics to Focus On: ${topicsToFocus.join(', ')}
Number of Questions: ${numberOfQuestions}

If a question requires a code example, include it in the answer using a markdown code block with the correct language tag (e.g., \`\`\`js ... \`\`\` or \`\`\`python ... \`\`\`).

Please generate ${numberOfQuestions} technical interview questions and answers in the following JSON format:

\`\`\`json
[
  {
    "question": "First question here",
    "answer": "A concise answer here. If the answer involves code, include a code example using a markdown code block."
  },
  {
    "question": "Second question here",
    "answer": "A concise answer here. If the answer involves code, include a code example using a markdown code block."
  }
]
\`\`\`

Respond only with valid JSON inside a code block.
`);

const conceptExplainerPrompt = (question) => (`
You are an AI trained to generate clear and long detailed explanations for technical interview questions.

If the explanation involves code, include a code example using a markdown code block with the correct language tag (e.g., \`\`\`js ... \`\`\` or \`\`\`python ... \`\`\`).

Please return your response strictly in the following JSON format:

\`\`\`json
{
  "question": "${question}",
  "explanation": "A detailed explanation of the concept, including why it matters and how it works. If code is relevant, include a code example using a markdown code block.",
  "keyPoints": [
    "Key point 1",
    "Key point 2",
    "Key point 3"
  ]
}
\`\`\`

Question: ${question}

Respond only in the format specified.
`);

const interviewSummaryPrompt = (questionsAndAnswers) => (`
You are an AI interview coach. Analyze the following interview transcript (questions and user answers). Identify the user's strong and weak topics, and provide a concise summary of their performance.

Transcript:
${questionsAndAnswers.map((qa, i) => `Q${i+1}: ${qa.question}\nA${i+1}: ${qa.answer}`).join('\n')}

Return your response strictly in the following JSON format:

\`\`\`json
{
  "summary": "A concise summary of the user's interview performance.",
  "strengths": ["Topic 1", "Topic 2"],
  "weaknesses": ["Topic 3", "Topic 4"]
}
\`\`\`

Respond only in the format specified.
`);

module.exports = { questionAnswerPrompt, conceptExplainerPrompt, interviewSummaryPrompt };

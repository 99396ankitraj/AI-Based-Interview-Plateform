import React, { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import moment from 'moment';
import {AnimatePresence, motion} from 'framer-motion';
import { LuCircleAlert, LuListCollapse, LuMic } from 'react-icons/lu';
import SpinnerLoader from '../../Loader/SpinnerLoader';
import {toast} from "react-hot-toast";
import DashboardLayout from '../../layouts/DashboardLayout';
import RoleInfoHeader from './components/RoleInfoHeader';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import QuestionCard from '../../Cards/QuestionCard';
import AIResponsePreview from './components/AIResponsePreview';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import robotImg from '../../assets/robot.png';

const InterviewPrep = () => {
  const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "if", "then", "else", "when", "at", "by", "for", "with",
  "about", "against", "between", "into", "through", "during", "before", "after", "above", "below",
  "to", "from", "up", "down", "in", "out", "on", "off", "over", "under", "again", "further",
  "then", "once", "here", "there", "all", "any", "both", "each", "few", "more", "most", "other",
  "some", "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very",
  "can", "will", "just", "don", "should", "now", "is", "am", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did"
]);

  const {sessionId} = useParams();
  const [sessionData, setSessionData] =useState(null);
  const [errorMsg, setErrorMsg]= useState("");

  const [openLeanMoreDrawer, setOpenLeanMoreDrawer] =useState(false);
  const [explanation, setExplanation]= useState(null);
  const[isLoading, setIsLoading]=useState(false);
  const [isUpdateLoader, setIsUpdateLoader]=useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [answerInput, setAnswerInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const { transcript, listening, resetTranscript } = useSpeechRecognition();
  const [showConfirm, setShowConfirm] = useState(false);
  const lastAnswerRef = useRef(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const navigate = useNavigate();
  const [lastTranscript, setLastTranscript] = useState('');

  const fetchSessionDetailsById = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.SESSION.GET_ONE(sessionId));
      if (response.data && response.data.session) {
        const session = response.data.session;
        setSessionData(session);

        // If this is an interview session that has already been completed,
        // show the generated summary immediately instead of restarting the interview.
        if (session.type === 'interview' && session.summary) {
          setSummaryData({
            summary: session.summary,
            strengths: session.strengths || [],
            weaknesses: session.weaknesses || [],
          });
          setShowSummary(true);
        }
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const generateConceptExplanation = async (question) => {
    try {
      setErrorMsg("");
      setIsLoading(true);
      setExplanation(null);
      setOpenLeanMoreDrawer(true);
      const response = await axiosInstance.post(API_PATHS.AI.GENERATE_EXPLANATION, { question });
      if (response.data && response.data.result) {
        let explanationText = '';
        if (typeof response.data.result === 'string') {
          explanationText = response.data.result;
        } else if (Array.isArray(response.data.result)) {
          // If result is an array of explanations, join them
          explanationText = response.data.result
            .map(r => (typeof r === 'string' ? r : r.explanation || JSON.stringify(r)))
            .join('\n\n');
        } else if (typeof response.data.result === 'object' && response.data.result.explanation) {
          explanationText = response.data.result.explanation;
        } else {
          explanationText = JSON.stringify(response.data.result);
        }
        setExplanation(explanationText);
      } else {
        setExplanation('No explanation found.');
      }
    } catch (error) {
      setExplanation('Failed to fetch explanation.');
      toast.error('Failed to fetch explanation.');
      setErrorMsg("Failed to fetch explanation.");
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleQuestionPinStatus = async (questionId) => {
    setIsUpdateLoader(true);
    try {
      await axiosInstance.post(API_PATHS.QUESTION.PIN(questionId));
      fetchSessionDetailsById();
    } catch (error) {
      toast.error('Failed to update pin status.');
    } finally {
      setIsUpdateLoader(false);
    }
  };

  const uploadMoreQuestions = async () => {
    if (!sessionData) {
      toast.error('Session data not available');
      return;
    }

    // Prepare topicsToFocus as array for the AI endpoint
    let topicsArr = [];
    if (Array.isArray(sessionData.topicsToFocus)) {
      topicsArr = sessionData.topicsToFocus;
    } else if (typeof sessionData.topicsToFocus === 'string' && sessionData.topicsToFocus.trim() !== '') {
      topicsArr = sessionData.topicsToFocus.split(',').map(t => t.trim()).filter(Boolean);
    } else if (sessionData.questions && sessionData.questions.length > 0) {
      // Fallback: extract topics from first few words of each question
      topicsArr = sessionData.questions
        .map(q => (typeof q.question === 'string' ? q.question.split(' ').slice(0, 3).join(' ') : ''))
        .filter(Boolean);
    } else {
      topicsArr = ['General interview topics'];
    }

    setIsLoading(true);
    try {
      // Generate additional questions
      const aiResponse = await axiosInstance.post(API_PATHS.AI.GENERATE_QUESTIONS, {
        role: sessionData.role,
        experience: sessionData.experience,
        topicsToFocus: topicsArr,
        numberOfQuestions: 5,
      });

      const generatedQuestions = aiResponse.data?.result || [];
      if (!Array.isArray(generatedQuestions) || generatedQuestions.length === 0) {
        toast.error('Failed to generate additional questions');
        setIsLoading(false);
        return;
      }

      // Add the new questions to the session
      const response = await axiosInstance.post(API_PATHS.QUESTION.ADD_TO_SESSION, {
        sessionId: sessionId,
        questions: generatedQuestions,
      });

      if (response.data?.success) {
        toast.success('Additional questions added successfully!');
        fetchSessionDetailsById();
      } else {
        toast.error('Failed to add questions to session');
      }
    } catch (error) {
      console.error('Error uploading more questions:', error);
      toast.error('Failed to upload more questions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerChange = (e) => setAnswerInput(e.target.value);
  const handleStartSpeech = () => {
    if (!listening) {
      setLastTranscript('');
      resetTranscript();
      SpeechRecognition.startListening({ continuous: false });
    }
  };
  const handleStopSpeech = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    }
  };
  const handleSubmitAnswer = async () => {
    if (!sessionData || !sessionData.questions || !sessionData.questions[currentQuestionIndex]) return;
    if (currentQuestionIndex + 1 === sessionData.questions.length) {
      // Last question: show confirmation dialog
      setShowConfirm(true);
      lastAnswerRef.current = answerInput;
      return;
    }
    await submitAnswer(answerInput);
  };
  const submitAnswer = async (finalAnswer) => {
    setIsSubmitting(true);
    const question = sessionData.questions[currentQuestionIndex];
    const method = transcript ? 'speech' : 'text';
    try {
      await axiosInstance.post(API_PATHS.SESSION.ANSWER(sessionId), {
        questionId: question._id,
        answer: finalAnswer,
        method,
        transcript: transcript || '',
      });
      setUserAnswers([...userAnswers, { question: question.question, answer: finalAnswer }]);
      setAnswerInput('');
      resetTranscript();
      if (currentQuestionIndex + 1 < sessionData.questions.length) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        // End interview and get summary
        const aiSummaryRes = await axiosInstance.post(API_PATHS.AI.INTERVIEW_SUMMARY, {
          questionsAndAnswers: [...userAnswers, { question: question.question, answer: finalAnswer }],
        });
        await axiosInstance.post(API_PATHS.SESSION.END_INTERVIEW(sessionId), {
          summary: aiSummaryRes.data.summary,
          strengths: aiSummaryRes.data.strengths,
          weaknesses: aiSummaryRes.data.weaknesses,
        });
        setSummaryData(aiSummaryRes.data);
        setShowSummary(true);
        setTimeout(() => setShowReview(true), 1000); // Show review after summary
      }
    } catch (err) {
      toast.error('Failed to submit answer.');
    } finally {
      setIsSubmitting(false);
      setShowConfirm(false);
    }
  };

  useEffect(()=>{
    if(sessionId){
      fetchSessionDetailsById();
    }
    return ()=>{};
  }, []);

  // Speak out the current question when it changes (Web Speech API)
  useEffect(() => {
    // Do not speak if interview is already completed and we're showing summary/review
    if (
      sessionData?.type === 'interview' &&
      !showSummary &&
      !showReview &&
      sessionData.questions &&
      sessionData.questions[currentQuestionIndex]
    ) {
      const utterance = new window.SpeechSynthesisUtterance(
        sessionData.questions[currentQuestionIndex].question
      );
      setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.cancel(); // Stop any previous speech
      window.speechSynthesis.speak(utterance);
    }
    // Cleanup: stop speech on unmount or when dependencies change
    return () => {
      setIsSpeaking(false);
      window.speechSynthesis.cancel();
    };
    // eslint-disable-next-line
  }, [currentQuestionIndex, sessionData?.questions, showSummary, showReview]);

  // Update answerInput as transcript changes, appending to existing content
  useEffect(() => {
    if (listening && transcript) {
      // Only append the new part of the transcript
      if (transcript !== lastTranscript) {
        setAnswerInput(prev => prev + transcript.slice(lastTranscript.length));
        setLastTranscript(transcript);
      }
    }
    // eslint-disable-next-line
  }, [transcript, listening]);

  return (
    <DashboardLayout>
      <RoleInfoHeader
        role={sessionData?.role|| ""}
        topicsToFocus ={sessionData?.topicsToFocus || ""}
        experience={sessionData?.experience ||"-"}
        questions={sessionData?.questions?.length ||"-"}
        description={sessionData?.description||""}
        lastUpdated={
          sessionData?.updatedAt
          ? moment(sessionData.updatedAt).format("Do MMM YYYY"): " "
        }
      />
      <div className='container mx-auto pt-1 pb-4 px-4 md:px-0'>
        {sessionData?.type === 'interview' ? (
          showReview ? (
            <div className='bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto'>
              <h2 className='text-2xl font-bold mb-4'>Interview Review</h2>
              <ul className='space-y-8'>
                {sessionData.questions.map((q, idx) => {
                  const userAns = userAnswers[idx]?.answer || '';
                  const correctAns = q.answer || '';
                  const filterTechnicalWords = words => words.filter(w => w && !STOPWORDS.has(w));
                  const userSet = new Set(filterTechnicalWords(userAns.trim().toLowerCase().split(/\s+/)));
                  const correctSet = new Set(filterTechnicalWords(correctAns.trim().toLowerCase().split(/\s+/)));
                  const intersection = new Set([...userSet].filter(x => correctSet.has(x)));
                  const union = new Set([...userSet, ...correctSet]);
                  const accuracy = union.size > 0 ? Math.round((intersection.size / union.size) * 100) : 0;
                  const isCorrect = accuracy >= 40;
                  return (
                    <li key={q._id || idx} className={`rounded-xl shadow-md p-5 bg-gradient-to-br from-white to-gray-50 border border-gray-200 relative`}>
                      <div className='flex items-center gap-3 mb-2'>
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          {isCorrect ? (
                            <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                          ) : (
                            <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                          )}
                        </span>
                        <div className='font-semibold text-base text-gray-800'>Q{idx + 1}:</div>
                        <div className='text-gray-700 text-base font-medium'>{q.question}</div>
                      </div>
                      <div className='mt-2 mb-1'>
                        <div className='text-xs font-semibold text-gray-500 mb-1'>Your Answer:</div>
                        <div className={`rounded px-3 py-2 text-sm font-medium border ${isCorrect ? 'bg-green-50 border-green-100 text-green-900' : 'bg-red-50 border-red-100 text-red-900'}`}>{userAns}</div>
                      </div>
                      <div className='mb-1'>
                        <div className='text-xs font-semibold text-gray-500 mb-1'>Correct Answer:</div>
                        <div className='rounded px-3 py-2 text-sm font-medium border bg-gray-50 border-gray-200 text-gray-900'>
                          <AIResponsePreview content={correctAns} />
                        </div>
                      </div>
                      <div className='flex items-center gap-2 mt-2'>
                        <span className='text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded px-2 py-1'>Accuracy: {accuracy}%</span>
                        {isCorrect ? (
                          <span className='text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded px-2 py-1'>Correct</span>
                        ) : (
                          <span className='text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1'>Incorrect</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <button className='btn-primary mt-6' onClick={() => navigate('/dashboard')}>Finish Review & Go to Dashboard</button>
            </div>
          ) : showSummary ? (
            <div className='bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto'>
              <h2 className='text-2xl font-bold mb-4'>Interview Summary</h2>
              <p className='mb-2'><strong>Summary:</strong> {summaryData?.summary}</p>
              <p className='mb-2'><strong>Strengths:</strong> {summaryData?.strengths?.join(', ')}</p>
              <p className='mb-2'><strong>Weaknesses:</strong> {summaryData?.weaknesses?.join(', ')}</p>
              <button className='btn-primary mt-4' onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            </div>
          ) : (
            <div className='max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6'>
              <h2 className='text-lg font-semibold mb-4'>Realtime Interview</h2>
              <div className='mb-2 text-sm text-gray-600'>
                <strong>Progress:</strong> Question {currentQuestionIndex + 1} of {sessionData.questions.length}
              </div>
                {/* Interviewer Image - Centered, Large, Enhanced UI */}
                <div className="flex flex-col items-center justify-center mb-4">
                  <div className="relative flex items-center justify-center w-48 h-48 md:w-64 md:h-64">
                    {/* Background circle with float animation and vibrant gradient */}
                    <div className="w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-blue-300 via-indigo-200 to-purple-300 shadow-2xl border-8 border-white flex items-center justify-center relative animate-float">
                      {/* Glowing ring */}
                      <span className="absolute inset-0 rounded-full border-4 border-blue-400 animate-pulse pointer-events-none" style={{ boxShadow: '0 0 48px 12px #6366f133' }}></span>
                      {/* Robot image */}
                      <img
                        src={robotImg}
                        alt='Robot'
                        className='w-[85%] h-[85%] object-cover rounded-full z-10 drop-shadow-2xl'
                        style={{ filter: 'contrast(1.15) saturate(1.3)' }}
                      />
                    </div>
                  </div>
                  <div className='flex items-center gap-3 mt-8'>
                    <span className='font-extrabold text-transparent text-2xl md:text-3xl bg-clip-text bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 drop-shadow'>Question {currentQuestionIndex + 1}:</span>
                    <span className={`inline-flex items-center justify-center ${isSpeaking ? 'animate-pulse text-blue-500' : 'text-gray-400'}`}>
                      <LuMic size={28} />
                    </span>
                  </div>
                  <div className='text-2xl md:text-3xl font-semibold mt-3 text-center text-gray-800 drop-shadow-sm'>{sessionData.questions[currentQuestionIndex]?.question}</div>
                </div>
                {/* End Interviewer Image */}
                <textarea
                  className='w-full border rounded p-2 mb-2'
                  rows={3}
                  value={answerInput}
                  onChange={handleAnswerChange}
                  placeholder='Type your answer or use speech-to-text...'
                  disabled={isSubmitting}
                />
                <div className='flex gap-2 mb-2'>
                  {/* Mic Button - visually appealing, animated when listening */}
                  <button
                    type='button'
                    onClick={listening ? handleStopSpeech : handleStartSpeech}
                    disabled={isSubmitting}
                    className={`flex items-center justify-center rounded-full w-12 h-12 text-white shadow-lg transition-all duration-200 border-2 border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 active:scale-95
                      ${listening ? 'bg-blue-600 animate-pulse scale-110' : 'bg-gradient-to-br from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800'}`}
                    aria-label={listening ? 'Stop Recording' : 'Start Recording'}
                    title={listening ? 'Stop Recording' : 'Start Recording'}
                  >
                    <LuMic size={28} />
                  </button>
                  <button
                    className='btn-primary'
                    type='button'
                    onClick={handleSubmitAnswer}
                    disabled={isSubmitting || !answerInput.trim()}
                  >
                    {isSubmitting ? 'Submitting...' : (currentQuestionIndex + 1 === sessionData.questions.length ? 'Submit & Finish' : 'Submit Answer')}
                  </button>
                </div>
                {listening && (
                  <div className='mb-2 text-blue-700 text-xs'>
                    <strong>Live Transcript:</strong> {transcript}
                  </div>
                )}
                <div className='mt-4'>
                  <strong>Your Answers:</strong>
                  <ul className='list-disc pl-6'>
                    {userAnswers.map((ua, idx) => (
                      <li key={idx}><strong>Q{idx + 1}:</strong> {ua.question} <br /> <strong>A:</strong> {ua.answer}</li>
                    ))}
                  </ul>
                </div>
                {showConfirm && (
                  <div className='fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50'>
                    <div className='bg-white rounded-lg shadow-lg p-6 max-w-sm w-full'>
                      <h3 className='text-lg font-semibold mb-2'>Finish Interview?</h3>
                      <p className='mb-4'>Are you sure you want to submit your last answer and finish the interview?</p>
                      <div className='flex gap-3 justify-end'>
                        <button className='btn-secondary' onClick={() => setShowConfirm(false)}>Cancel</button>
                        <button className='btn-primary' onClick={() => submitAnswer(lastAnswerRef.current)}>Yes, Submit & Finish</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
          )
        ) : (
          <>
            <h2 className='text-lg font-semibold color-black'>Interview Q&A</h2>

            <div className='grid grid-cols-12 gap-4 mt-5 mb-10'>
              <div className={`col-span-12 ${
                openLeanMoreDrawer ? "md:col-span-7" : "md:col-span-8"
              }`}>
                <AnimatePresence>
                  {sessionData?.questions?.map((data, index) =>{
                    return (
                      <motion.div
                      key={data._id || index}
                      initial={{opacity:0, y:-20}}
                      animate={{opacity: 1, y:0}}
                      exit={{opacity:0 , scale:0.95}}
                      transition={{
                        duration: 0.4,
                        type: "spring",
                        stiffness: 100,
                        delay: index* 0.1,
                        damping:15,
                      }}
                      layout
                      layoutId={`question-${data._id || index}`}>
                        <>
                        <QuestionCard
                          question={data?.question}
                          answer={data?.answer}
                          onLearnMore={() =>
                            generateConceptExplanation(data.question)
                          }
                          isPinned={data?.isPinned}
                          onTogglePin ={()=> toggleQuestionPinStatus(data._id)}
                          />
                        </>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>

                {/* Load More Questions Button */}
                <div className="flex justify-center mt-8">
                  <button
                    onClick={uploadMoreQuestions}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isLoading ? (
                      <>
                        <SpinnerLoader />
                        <span>Adding Questions...</span>
                      </>
                    ) : (
                      <>
                        <span>Load More Questions</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              {openLeanMoreDrawer && (
                <div className="col-span-12 md:col-span-5 bg-white rounded-lg shadow-lg p-6 relative prose prose-slate max-w-none">
                  <button
                    className="absolute top-2 right-2 text-gray-500 hover:text-black"
                    onClick={() => {
                      setOpenLeanMoreDrawer(false);
                      setExplanation(null);
                    }}
                  >
                    Close
                  </button>
                  <h3 className="text-lg font-semibold mb-4">Concept Explanation</h3>
                  {isLoading ? (
                    <SpinnerLoader />
                  ) : (
                    <AIResponsePreview content={explanation} />
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default InterviewPrep
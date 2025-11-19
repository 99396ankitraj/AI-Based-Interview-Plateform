const express = require("express");
const {createSession , getSessionById , getMySessions , deleteSession,
  startInterviewSession, saveInterviewAnswer, endInterviewSession, getMyInterviewSessions
} = require("../controllers/sessionController");
const {
  createScheduledInterview,
  getScheduledInterviews,
  updateScheduledInterview,
  deleteScheduledInterview,
} = require("../controllers/scheduledInterviewController");

const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post('/create', protect, createSession);
router.get('/my-sessions', protect, getMySessions);
router.get('/my-interviews', protect, getMyInterviewSessions);
router.get('/scheduled', getScheduledInterviews);
router.post('/scheduled', createScheduledInterview);
router.put('/scheduled/:id', updateScheduledInterview);
router.delete('/scheduled/:id', deleteScheduledInterview);

router.get('/:id', protect, getSessionById);
router.delete('/:id', protect, deleteSession);
router.post('/start-interview', protect, startInterviewSession);
router.post('/:id/answer', protect, saveInterviewAnswer);
router.post('/:id/end-interview', protect, endInterviewSession);

module.exports = router;
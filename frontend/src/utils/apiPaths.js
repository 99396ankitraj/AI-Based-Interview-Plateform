export const BASE_URL="http://localhost:8000";

export const API_PATHS={
  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    GET_PROFILE: "/api/auth/profile",
    GET_USERS: "/api/auth/users",
  },

  IMAGE: {
    UPLOAD_IMAGE: "/api/auth/upload-image",
  },
  AI:{
    GENERATE_QUESTIONS:"/api/ai/generate-questions",
    GENERATE_EXPLANATION: "/api/ai/generate-explanation",
    INTERVIEW_SUMMARY: "/api/ai/interview-summary",
  },
  SESSION: {
    CREATE:"/api/sessions/create",
    GET_ALL:"/api/sessions/my-sessions",
    GET_ONE: (id) => `/api/sessions/${id}`,
    DELETE: (id) => `/api/sessions/${id}`,
    START_INTERVIEW: "/api/sessions/start-interview",
    ANSWER: (id) => `/api/sessions/${id}/answer`,
    END_INTERVIEW: (id) => `/api/sessions/${id}/end-interview`,
    GET_ALL_INTERVIEWS: "/api/sessions/my-interviews",
    GET_SCHEDULED_INTERVIEWS: "/api/sessions/scheduled",
    CREATE_SCHEDULED_INTERVIEW: "/api/sessions/scheduled",
    UPDATE_SCHEDULED_INTERVIEW: (id) => `/api/sessions/scheduled/${id}`,
    DELETE_SCHEDULED_INTERVIEW: (id) => `/api/sessions/scheduled/${id}`,
  },

  QUESTION: {
    ADD_TO_SESSION: "/api/questions/add",
    PIN: (id) => `/api/questions/${id}/pin`,
    UPDATE_NOTE: (id) => `/api/questions/${id}/note`,
  },
};
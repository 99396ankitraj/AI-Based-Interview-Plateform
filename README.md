# Smart Interview Prep AI Assistant

Simple setup guide for running the project locally.

---

## 1. Project Overview

This is an AI-based interview preparation app where:

- Users can **learn** from curated questions and AI-generated answers.
- Users can take **mock AI interviews** with realtime feedback (text and voice-based).
- Users can give **scheduled interviews** created by the admin.
- Admin can **schedule HR / Technical / Behavioral interviews** for users and see their completion status.
- All interview **statuses** (scheduled, in-progress, completed) are reflected on both user and admin dashboards.

This README focuses only on how to set up and run the project.

---

## 2. Tech Stack

**Frontend**

- React
- React Router
- Tailwind CSS
- Axios
- react-hot-toast
- moment
- framer-motion
- react-speech-recognition

**Backend**

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)

---

## 3. Prerequisites

- Node.js (LTS version recommended)
- npm or yarn
- MongoDB (local or cloud, e.g. MongoDB Atlas)

---

## 4. Backend Setup

1. Go to the backend folder:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file inside the `backend` folder with content similar to:

   ```bash
   MONGO_URI=mongodb://localhost:27017/interview-assistant
   JWT_SECRET=your_jwt_secret_here
   PORT=5000
   ```

   - Change `MONGO_URI` if you use a different MongoDB connection string.
   - Choose any strong value for `JWT_SECRET`.

4. Start the backend server:

   ```bash
   npm start
   ```

   By default it will run on `http://localhost:5000` (or the `PORT` you configured).

---

## 5. Frontend Setup

1. In a new terminal, go to the frontend folder:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. (Optional) If you have a custom API URL, create a `.env` file in `frontend` and configure it as needed. In most cases the default configuration (calling `/api/...` against the backend) is enough for local development.

4. Start the frontend app:

   ```bash
   npm start
   ```

   The React app will run on `http://localhost:3000`.

---

## 6. Admin Login

Admin access is controlled on the frontend with a simple credential check.

- **Admin email**: `admin@admin.com`
- **Admin password**: `admin123`

Use these credentials on the login page in **admin mode** to access the admin dashboard.

---

## 7. Quick Start

1. Make sure MongoDB is running.
2. Start **backend** (`npm start` inside `backend`).
3. Start **frontend** (`npm start` inside `frontend`).
4. Open `http://localhost:3000` in your browser.
5. Register/login as a user, or log in as admin using the admin credentials above.

That’s it — the app should now be running locally.

import React from 'react'
import { BrowserRouter as Router, Routes, Route} from "react-router-dom";
import { Toaster } from "react-hot-toast";


import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Home/Dashboard";
import InterviewPrep from "./pages/InterviewPrep/InterviewPrep";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import UserProvider from './context/userContext';


const App = () => {
  return (
    <UserProvider>
    <div >
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage/>}/>
          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route path="/interview-prep/:sessionId" element={<InterviewPrep/>}/>
          <Route path="/admin-dashboard" element={<AdminDashboard/>}/>
          <Route path="/admin-dashboard/hr" element={<AdminDashboard/>}/>
          <Route path="/admin-dashboard/technical" element={<AdminDashboard/>}/>
          <Route path="/admin-dashboard/behavioral" element={<AdminDashboard/>}/>
        </Routes>
      </Router>


      <Toaster
      toastOptions={{
        className: "",
        style: {
          fontSize: "13px",
        },
      }}
      />
    </div>
    </UserProvider>
  );
};

export default App;
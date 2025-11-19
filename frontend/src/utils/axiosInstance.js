import axios from "axios";
import {BASE_URL} from "./apiPaths";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 80000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  }
});

axiosInstance.interceptors.request.use(
  (config) =>{
    const accessToken = localStorage.getItem("token");
    if(accessToken){
      config.headers.Authorization =`Bearer ${accessToken}`;
    }
    return config;
  },
  (error) =>{
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) =>{
    return response;
  },
  (error) => {
    if(error.response){
      if (error.response.status === 401){
        const token = localStorage.getItem("token");
        // Only redirect to login if a real user token was present (normal user flow).
        // For admin mode without token, avoid redirecting so the admin panel is not logged out.
        if (token){
          window.location.href = "/";
        } else {
          console.error(error);
        }
      }
      else if(error.response.status ===500){
        console.error("Server error. please try again later.");
      }
    }else if (error.code ==="ECONNABORATED"){
      console.error("Request timeout. Please try again.");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
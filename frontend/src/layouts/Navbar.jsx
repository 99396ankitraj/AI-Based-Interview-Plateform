import React from 'react'
import ProfileInfoCard from '../Cards/ProfileInfoCard';
import {Link, useNavigate} from "react-router-dom";


const Navbar = () => {
  const navigate = useNavigate();
  const isAdmin = typeof window !== 'undefined' && localStorage.getItem('isAdmin') === 'true';

  const handleAdminLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/');
  };

  return (
    <div className='sticky top-0 z-30 bg-white/90 backdrop-blur-sm border-b border-gray-200 shadow-sm'>
      <div className='container mx-auto flex items-center justify-between gap-4 h-16 px-4 md:px-0'>
        <Link to={isAdmin ? "/admin-dashboard" : "/dashboard"} className='flex items-center gap-2 group'>
          <div className='w-9 h-9 rounded-2xl bg-gradient-to-br from-orange-400 via-amber-300 to-yellow-300 flex items-center justify-center shadow-sm border border-orange-200 group-hover:scale-105 transition-transform'>
            <span className='text-sm font-bold text-white'>AI</span>
          </div>
          <div className='flex flex-col leading-tight'>
            <span className='text-base md:text-lg font-semibold text-gray-900 tracking-tight'>Interview Prep AI</span>
            <span className='text-[11px] md:text-xs text-gray-500'>Smart practice for your next interview</span>
          </div>
        </Link>
        <div className='flex items-center gap-3'>
          {isAdmin && (
            <div className='flex items-center gap-2'>
              <span className='px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100'>
                Admin Mode
              </span>
              <button
                type='button'
                className='text-[11px] px-3.5 py-1.5 rounded-full bg-gradient-to-r from-rose-500 to-red-500 text-white font-semibold shadow-sm hover:shadow-md hover:brightness-110 transition-all'
                onClick={handleAdminLogout}
              >
                Logout
              </button>
            </div>
          )}
          <ProfileInfoCard />
        </div>
      </div>
    </div>
  )
}

export default Navbar
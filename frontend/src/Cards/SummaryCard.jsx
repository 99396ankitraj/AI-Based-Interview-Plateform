import React from 'react';
import { LuTrash2 } from 'react-icons/lu';
import { getInitials } from '../utils/helper';

const SummaryCard = ({
  colors,
  role,
  topicsToFocus,
  experience,
  questions,
  description,
  lastUpdated,
  onSelect,
  onDelete,
  sessionType, // new prop
}) => {
  return (
    <div
      className="bg-white border border-gray-300/4 rounded-xl p-2 overflow-hidden cursor-pointer hover:shadow-xl shadow-gray-100 relative group"
      onClick={onSelect}
    >
      {/* Session type badge */}
      {sessionType === 'interview' && (
        <span className="absolute top-2 left-2 bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded z-10 font-semibold shadow">Interview</span>
      )}
      <div
        className='rounded-lg p-4 cursor-pointer relative'
        style={{ background: colors.bgcolor }}
      >
        <div className='flex items-start'>
          <div className='flex-shrink-0 w-12 h-12 bg-white rounded-md flex items-center justify-center mr-4'>
            {/* Debug: log the role prop */}
            {(() => { console.log('SummaryCard role:', role); return null; })()}
            <span className='text-lg font-semibold text-black'>
              {getInitials(role) || (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="8" r="4" fill="#e5e7eb" />
                  <rect x="4" y="16" width="16" height="6" rx="3" fill="#e5e7eb" />
                </svg>
              )}
            </span>
          </div>
          <div className='flex-grow'>
            <div className='flex justify-between items-start'>
              <div>
                <h2 className='text-[17px] font-medium'>{role}</h2>
                <p className='text-xs text-medium text-gray-900'>{topicsToFocus}</p>
              </div>
            </div>
          </div>
        </div>
        <button
          className='hidden group-hover:flex items-center gap-2 text-xs text-rose-500 font-medium bg-rose-50 px-3 py-1 rounded text-nowrap border border-rose-100 hover:border-rose-200 cursor-pointer absolute top-0 right-0'
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <LuTrash2 />
        </button>
      </div>
      <div className='px-3 pb-3'>
        <div className='flex items-center gap-3 mt-4'>
          <div className='text-[10px] font-medium text-black px-3 py-1 border border-gray-900 rounded-full'>
            Experience: {experience} {experience === 1 ? "Year" : "Years"}
          </div>
          <div className='text-[10px] font-medium text-black px-3 py-1 border border-gray-900 rounded-full'>
            {questions} Q&A
          </div>
          <div className='text-[10px] font-medium text-black px-3 py-1 border border-gray-900 rounded-full'>
            Last Updated: {lastUpdated}
          </div>
        </div>
        <p className='text-[12px] text-gray-500 font-medium line-clamp-2 mt-3'>
          {description}
        </p>
      </div>
    </div>
  );
};

export default SummaryCard;

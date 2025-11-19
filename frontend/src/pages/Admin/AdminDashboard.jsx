import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import Modal from '../../components/Modal';
import ScheduleInterviewForm from '../Home/ScheduleInterviewForm';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import moment from 'moment';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [scheduledInterviews, setScheduledInterviews] = useState([]);

  const location = useLocation();
  const navigate = useNavigate();

  const path = location.pathname.toLowerCase();
  const activeCategory =
    path.endsWith('/hr') ? 'hr' :
    path.endsWith('/technical') ? 'technical' :
    path.endsWith('/behavioral') ? 'behavioral' : 'all';

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const res = await axiosInstance.get(API_PATHS.AUTH.GET_USERS);
        console.log('AdminDashboard /users response:', res.data);

        const data = res.data;
        const usersArray = Array.isArray(data) ? data : (data && Array.isArray(data.users) ? data.users : []);

        setUsers(usersArray);
        console.log('AdminDashboard users state length:', usersArray.length);
      } catch (error) {
        console.error('Failed to fetch users', error);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchScheduled = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.SESSION.GET_SCHEDULED_INTERVIEWS);
        setScheduledInterviews(res.data || []);
      } catch (error) {
        console.error('Failed to fetch scheduled interviews (admin)', error);
      }
    };
    fetchUsers();
    fetchScheduled();
  }, []);

  // Poll scheduled interviews periodically so status updates (like completed) reflect automatically
  useEffect(() => {
    let intervalId;
    const pollScheduled = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.SESSION.GET_SCHEDULED_INTERVIEWS);
        setScheduledInterviews(res.data || []);
      } catch (error) {
        console.error('Failed to poll scheduled interviews (admin)', error);
      }
    };

    // Initial immediate fetch to reduce delay, then poll
    pollScheduled();
    intervalId = setInterval(pollScheduled, 15000); // 15 seconds

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="container mx-auto pt-6 pb-6 px-4 md:px-0">
        {/* Header */}
        <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500">
              Admin Dashboard
            </h1>
            <p className="text-xs md:text-sm text-gray-500 mt-1">
              All registered users in the system.
            </p>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[11px] font-medium text-indigo-700 w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              <span>Total users: {users.length}</span>
            </div>
          </div>

          {/* Simple toolbar (non-functional search for now) */}
          <div className="flex items-center gap-3 text-xs">
            <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-full bg-white border border-slate-200 shadow-sm min-w-[220px]">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <input
                type="text"
                placeholder="Search users (UI only)"
                className="w-full bg-transparent text-[11px] focus:outline-none placeholder:text-slate-400"
                readOnly
              />
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-slate-900 text-white font-semibold text-[11px] shadow-sm hover:bg-slate-800 active:bg-slate-900 transition-colors"
              onClick={() => window.location.reload()}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Admin category navbar: All / HR / Technical / Behavioral */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
          {[
            { key: 'all', label: 'All', path: '/admin-dashboard' },
            { key: 'hr', label: 'HR', path: '/admin-dashboard/hr' },
            { key: 'technical', label: 'Technical', path: '/admin-dashboard/technical' },
            { key: 'behavioral', label: 'Behavioral', path: '/admin-dashboard/behavioral' },
          ].map(tab => {
            const isActive = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                className={
                  'px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-colors ' +
                  (isActive
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50')
                }
                onClick={() => navigate(tab.path)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Users table card */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
          {isLoading ? (
            <div className="px-6 py-8 text-sm text-gray-600">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-gray-600">
              <p className="font-semibold mb-1">No users found.</p>
              <p className="text-xs text-gray-400">Registered users will appear here once they sign up.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-50/80 border-b border-slate-200">
                  <tr className="text-xs md:text-sm text-gray-500">
                    <th className="py-3 pl-5 pr-2 font-semibold tracking-wide">Name</th>
                    <th className="py-3 px-2 font-semibold tracking-wide">Email</th>
                    <th className="py-3 px-2 font-semibold tracking-wide">User ID</th>
                    <th className="py-3 pl-2 pr-5 font-semibold tracking-wide text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, idx) => (
                    <tr
                      key={u._id}
                      className={
                        `border-b last:border-0 transition-colors ` +
                        (idx % 2 === 0 ? 'bg-white hover:bg-slate-50' : 'bg-slate-50/60 hover:bg-slate-100')
                      }
                    >
                      <td className="py-3 pl-5 pr-2 text-gray-900 text-sm">
                        <div className="font-semibold text-sm">
                          {u.name || 'Unnamed User'}
                        </div>
                        <div className="text-[11px] text-gray-400">{u._id}</div>
                      </td>
                      <td className="py-3 px-2 text-gray-700 text-sm break-all">
                        {u.email}
                      </td>
                      <td className="py-3 px-2 text-gray-400 text-[11px] break-all">
                        {u._id}
                      </td>
                      <td className="py-3 pl-2 pr-5 text-right">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-600 text-white text-[11px] font-semibold shadow-sm hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
                          onClick={() => {
                            setSelectedCandidate(u);
                            setIsScheduleModalOpen(true);
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-300" />
                          <span>Schedule Interview</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Scheduled interviews section for admin, filtered by category */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg md:text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 to-teal-500">
                Scheduled Interviews
              </h2>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Filtered by: {activeCategory === 'all' ? 'All' : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}
              </p>
            </div>
          </div>

          {scheduledInterviews.length === 0 ? (
            <p className="text-center text-gray-500 text-xs md:text-sm">No scheduled interviews.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {scheduledInterviews
                .filter(item => {
                  if (activeCategory === 'all') return true;
                  const names = (item.rounds || []).map(r => String(r.name || '').toLowerCase());
                  if (activeCategory === 'hr') return names.includes('hr');
                  if (activeCategory === 'technical') return names.includes('technical');
                  if (activeCategory === 'behavioral') return names.includes('behavioral');
                  return true;
                })
                .map(item => {
                  const totalRounds = item.rounds?.length || 0;
                  const currentRoundIndex = item.currentRoundIndex ?? 0;
                  const totalQuestions = item.totalQuestions || 0;
                  const currentQuestionIndex = item.currentQuestionIndex ?? 0;
                  const roundsProgress = totalRounds > 0 ? ((currentRoundIndex + 1) / totalRounds) * 100 : 0;
                  const questionProgress = totalQuestions > 0 ? ((currentQuestionIndex + 1) / totalQuestions) * 100 : 0;
                  const rawProgress = questionProgress || roundsProgress;
                  const progress = item.status === 'completed' ? 100 : rawProgress;

                  let statusLabel = 'Scheduled';
                  if (item.status === 'completed') {
                    statusLabel = 'Interview Completed';
                  } else if (item.status === 'in_progress') {
                    statusLabel = 'In Progress';
                  } else if (item.status) {
                    statusLabel = item.status.replace('_', ' ');
                  }

                  return (
                    <div
                      key={item._id}
                      className='bg-white rounded-lg shadow-md p-4 flex flex-col justify-between border border-gray-100'
                    >
                      <div>
                        <div className='flex items-center justify-between mb-2'>
                          <h3 className='font-semibold text-sm text-gray-800'>
                            {item.role || 'Interview'}
                          </h3>
                          <span
                            className={`text-xs font-semibold px-2 py-1 rounded-full ${
                              item.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : item.status === 'in_progress'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </div>
                        <p className='text-xs text-gray-600 mb-1'>
                          {item.candidate?.name || 'Candidate'} ({item.candidate?.email || 'No email'})
                        </p>
                        {item.scheduledAt && (
                          <p className='text-xs text-gray-600 mb-2'>
                            {moment(item.scheduledAt).format('Do MMM YYYY, h:mm A')}
                          </p>
                        )}

                        {item.rounds && item.rounds.length > 0 && (
                          <div className='mb-2 text-xs text-gray-700'>
                            <div className='mb-1 font-semibold'>
                              Rounds: {item.rounds.map((r) => r.name).join(' • ')}
                            </div>
                            {totalRounds > 0 && (
                              <div className='text-[11px] text-gray-600'>
                                Current: {item.rounds[currentRoundIndex]?.name || 'N/A'} (
                                {Math.min(currentRoundIndex + 1, totalRounds)} of {totalRounds})
                              </div>
                            )}
                          </div>
                        )}

                        <div className='mt-2'>
                          <div className='flex justify-between text-[11px] text-gray-600 mb-1'>
                            <span>Progress</span>
                            <span>{Math.round(progress || 0)}%</span>
                          </div>
                          <div className='w-full h-1.5 bg-gray-200 rounded-full overflow-hidden'>
                            <div
                              className='h-1.5 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full'
                              style={{ width: `${Math.min(Math.round(progress || 0), 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className='mt-3 flex items-center justify-between gap-2'>
                        <button
                          type='button'
                          className={
                            'text-[11px] px-3 py-1 rounded-full font-semibold ' +
                            (item.status === 'completed'
                              ? 'bg-green-100 text-green-700 border border-green-300'
                              : 'bg-red-100 text-red-700 border border-red-300')
                          }
                          disabled
                        >
                          {item.status === 'completed' ? 'Interview Completed' : 'Interview Pending'}
                        </button>
                        <div className='flex gap-2'>
                          <button
                            className='text-[11px] px-2 py-1 rounded border border-gray-300 hover:bg-gray-50'
                            onClick={() => {
                              setSelectedCandidate(item.candidate);
                              setIsScheduleModalOpen(true);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className='text-[11px] px-2 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50'
                            onClick={async () => {
                              try {
                                await axiosInstance.delete(API_PATHS.SESSION.DELETE_SCHEDULED_INTERVIEW(item._id));
                                setScheduledInterviews(prev => prev.filter(si => si._id !== item._id));
                                toast.success('Scheduled interview deleted');
                              } catch (error) {
                                console.error('Failed to delete scheduled interview', error);
                                toast.error('Failed to delete scheduled interview');
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => {
          setIsScheduleModalOpen(false);
          setSelectedCandidate(null);
        }}
        title='Schedule Interview'
      >
        <ScheduleInterviewForm
          initialData={selectedCandidate ? { candidate: selectedCandidate } : null}
          onClose={() => {
            setIsScheduleModalOpen(false);
            setSelectedCandidate(null);
          }}
          onSaved={() => {
            if (selectedCandidate) {
              toast.success(`Meeting scheduled for ${selectedCandidate.name || selectedCandidate.email}`);
            } else {
              toast.success('Meeting scheduled');
            }
            // Refresh scheduled interviews so admin sees updates immediately
            axiosInstance
              .get(API_PATHS.SESSION.GET_SCHEDULED_INTERVIEWS)
              .then(res => setScheduledInterviews(res.data || []))
              .catch(err => console.error('Failed to refresh scheduled interviews', err));
          }}
        />
      </Modal>
    </DashboardLayout>
  );
}

export default AdminDashboard;

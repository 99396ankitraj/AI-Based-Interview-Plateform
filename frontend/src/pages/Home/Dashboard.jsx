import React, { useEffect, useState, useContext } from 'react';
import { LuPlus } from 'react-icons/lu';
import { CARD_BG } from "../../utils/data";
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import { UserContext } from '../../context/userContext';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import SummaryCard from '../../Cards/SummaryCard';
import moment from 'moment';
import Modal from '../../components/Modal';
import CreateSessionForm from './CreateSessionForm';
import DeleteAlertContent from '../../Loader/DeleteAlertContent';
import CreateInterviewForm from './CreateInterviewForm';
import ScheduleInterviewForm from './ScheduleInterviewForm';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    open: false,
    data: null,
  });
  const [openCreateInterviewModal, setOpenCreateInterviewModal] = useState(false);
  const [interviewSessions, setInterviewSessions] = useState([]);
  const [scheduledInterviews, setScheduledInterviews] = useState([]);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingScheduledInterview, setEditingScheduledInterview] = useState(null);

  const fetchAllSessions = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.SESSION.GET_ALL);
      console.log("Sessions fetched:", response.data);
      setSessions(response.data);
    } catch (error) {
      console.error("Error fetching session data:", error);
    }
  };

  const handleStartScheduledInterview = async (item) => {
    try {
      // If a session is already linked, just open it
      if (item.session || item.sessionId) {
        const sid = item.session || item.sessionId;
        navigate(`/interview-prep/${sid}`);
        return;
      }

      const topics = (item.rounds || []).map(r => r.name).filter(Boolean);
      const role = item.role || 'Interview';
      const experience = user?.experience || 1;

      // 1) Generate questions via AI (same as CreateInterviewForm flow)
      const aiResponse = await axiosInstance.post(API_PATHS.AI.GENERATE_QUESTIONS, {
        role,
        experience,
        topicsToFocus: topics,
        numberOfQuestions: 10,
      });
      const generatedQuestions = aiResponse.data?.result || [];

      // 2) Start interview session with generated questions
      const startRes = await axiosInstance.post(API_PATHS.SESSION.START_INTERVIEW, {
        role,
        experience,
        topicsToFocus: topics,
        description: item.notes || '',
        questions: generatedQuestions,
      });

      const sessionId = startRes.data?.session?._id;
      if (!sessionId) {
        toast.error('Could not start interview session.');
        return;
      }

      // 3) Link session back to scheduled interview and mark as in_progress
      try {
        await axiosInstance.put(API_PATHS.SESSION.UPDATE_SCHEDULED_INTERVIEW(item._id), {
          candidate: item.candidate?._id || item.candidate,
          role: item.role,
          scheduledAt: item.scheduledAt,
          rounds: item.rounds,
          notes: item.notes,
          status: 'in_progress',
          currentRoundIndex: 0,
          currentQuestionIndex: 0,
          session: sessionId,
        });
      } catch (err) {
        console.error('Failed to update scheduled interview with session', err);
      }

      toast.success('Interview started');
      navigate(`/interview-prep/${sessionId}`);
    } catch (error) {
      console.error('Failed to start scheduled interview', error);
      toast.error('Failed to start interview. Please try again.');
    }
  };

  const fetchScheduledInterviews = async () => {
    try {
      if (!user || !user._id) return;
      const response = await axiosInstance.get(
        `${API_PATHS.SESSION.GET_SCHEDULED_INTERVIEWS}?candidate=${user._id}`
      );
      setScheduledInterviews(response.data || []);
    } catch (error) {
      console.error('Error fetching scheduled interviews:', error);
    }
  };

  const deleteSession = async (session) => {
    if (!session || !session._id) return;
    try {
      await axiosInstance.delete(API_PATHS.SESSION.DELETE(session._id));
      toast.success('Session deleted successfully');
      setOpenDeleteAlert({ open: false, data: null });
      // Refresh both regular and realtime interview sessions so cards disappear immediately
      fetchAllSessions();
      fetchAllInterviewSessions();
    } catch (error) {
      toast.error('Failed to delete session');
    }
  };

  const fetchAllInterviewSessions = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.SESSION.GET_ALL_INTERVIEWS);
      setInterviewSessions(response.data);
    } catch (error) {
      console.error("Error fetching interview sessions:", error);
    }
  };

  useEffect(() => {
    fetchAllSessions();
    fetchAllInterviewSessions();
  }, []);

  useEffect(() => {
    fetchScheduledInterviews();
  }, [user]);

  const regularSessions = sessions.filter(s => !s.type || s.type === 'regular');

  // Exclude sessions that are linked to scheduled interviews from the realtime list
  const scheduledSessionIds = new Set(
    (scheduledInterviews || [])
      .map(si => (si.session ? String(si.session) : null))
      .filter(Boolean)
  );

  const onlyInterviewSessions = interviewSessions.filter(
    s => s.type === 'interview' && !scheduledSessionIds.has(String(s._id))
  );

  return (
    <DashboardLayout>
      <div className='container mx-auto pt-4 pb-4'>
        <div className='px-4 md:px-0 mb-6 grid grid-cols-1 md:grid-cols-3 gap-3'>
          <div className='rounded-2xl bg-white shadow-sm border border-orange-100 px-4 py-3 flex flex-col gap-1'>
            <span className='text-[11px] font-semibold uppercase tracking-wide text-orange-500'>Total Sessions</span>
            <span className='text-xl font-bold text-gray-900'>{sessions.length}</span>
            <span className='text-[11px] text-gray-500'>Includes all your practice sessions</span>
          </div>
          <div className='rounded-2xl bg-white shadow-sm border border-cyan-100 px-4 py-3 flex flex-col gap-1'>
            <span className='text-[11px] font-semibold uppercase tracking-wide text-cyan-500'>Realtime Interviews</span>
            <span className='text-xl font-bold text-gray-900'>{onlyInterviewSessions.length}</span>
            <span className='text-[11px] text-gray-500'>AI-powered simulated interviews</span>
          </div>
          <div className='rounded-2xl bg-white shadow-sm border border-emerald-100 px-4 py-3 flex flex-col gap-1'>
            <span className='text-[11px] font-semibold uppercase tracking-wide text-emerald-500'>Scheduled</span>
            <span className='text-xl font-bold text-gray-900'>{scheduledInterviews.length}</span>
            <span className='text-[11px] text-gray-500'>Upcoming interviews on your calendar</span>
          </div>
        </div>

        <div className='mb-2 px-4 md:px-0 flex items-center justify-between'>
          <div>
            <h2 className='text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-amber-500'>Regular Sessions</h2>
            <p className='text-[11px] text-gray-500 mt-0.5'>Saved practice sets you can revisit anytime</p>
          </div>
          <button
            className='h-10 md:h-11 flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF9324] to-[#e99a4b] text-xs md:text-sm font-semibold text-white px-5 md:px-6 py-2 rounded-full hover:bg-black hover:text-white transition-colors cursor-pointer hover:shadow-2xl hover:shadow-orange-300'
            onClick={() => setOpenCreateModal(true)}
          >
            <LuPlus className='text-lg md:text-xl text-white' />
            <span>Add New</span>
          </button>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-7 pt-1 pb-6 px-4 md:px-0'>
          {regularSessions.length === 0 ? (
            <p className='text-center text-gray-500 col-span-3'>No sessions found.</p>
          ) : (
            regularSessions.map((data, index) => (
              <SummaryCard
                key={data?._id}
                colors={CARD_BG[index % CARD_BG.length]}
                role={typeof data?.role === 'string' && !data.role.toLowerCase().includes('undefined') ? data.role : ''}
                topicsToFocus={
                  Array.isArray(data?.topicsToFocus)
                    ? data.topicsToFocus.join(", ")
                    : (data?.topicsToFocus ?? "")
                }
                experience={data?.experience || "-"}
                questions={data?.questions?.length || "-"}
                description={data?.description || ""}
                lastUpdated={
                  data?.updatedAt
                    ? moment(data.updatedAt).format("Do MMM YYYY")
                    : ""
                }
                sessionType={data?.type || 'regular'}
                onSelect={() => navigate(`/interview-prep/${data?._id}`)}
                onDelete={() => setOpenDeleteAlert({ open: true, data })}
              />
            ))
          )}
        </div>
        <div className='mt-8 mb-2 flex items-center justify-between px-4 md:px-0'>
          <div>
            <h2 className='text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-500 to-sky-500'>Realtime Interview Sessions</h2>
            <p className='text-[11px] text-gray-500 mt-0.5'>AI-driven mock interviews with live feedback</p>
          </div>
          <button
            className='h-10 md:h-11 flex items-center justify-center gap-2 bg-gradient-to-r from-[#24aaff] to-[#4be9e9] text-xs md:text-sm font-semibold text-white px-5 md:px-6 py-2 rounded-full hover:bg-black hover:text-white transition-colors cursor-pointer hover:shadow-2xl hover:shadow-cyan-300'
            onClick={() => setOpenCreateInterviewModal(true)}
          >
            <LuPlus className='text-lg md:text-xl text-white' />
            <span>Start Realtime Interview</span>
          </button>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-7 pt-1 pb-6 px-4 md:px-0'>
          {onlyInterviewSessions.length === 0 ? (
            <p className='text-center text-gray-500 col-span-3'>No interview sessions found.</p>
          ) : (
            onlyInterviewSessions.map((data, index) => (
              <SummaryCard
                key={data?._id}
                colors={CARD_BG[(index + 3) % CARD_BG.length]}
                role={typeof data?.role === 'string' && !data.role.toLowerCase().includes('undefined') ? data.role : ''}
                topicsToFocus={
                  Array.isArray(data?.topicsToFocus)
                    ? data.topicsToFocus.join(", ")
                    : (data?.topicsToFocus ?? "")
                }
                experience={data?.experience || "-"}
                questions={data?.questions?.length || "-"}
                description={data?.summary || data?.description || ""}
                lastUpdated={
                  data?.updatedAt
                    ? moment(data.updatedAt).format("Do MMM YYYY")
                    : ""
                }
                sessionType={data?.type || 'interview'}
                onSelect={() => navigate(`/interview-prep/${data?._id}`)}
                onDelete={() => setOpenDeleteAlert({ open: true, data })}
              />
            ))
          )}
        </div>

        <div className='mt-10 px-4 md:px-0'>
          <div className='flex items-center justify-between mb-3'>
            <div>
              <h2 className='text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 to-teal-500'>Scheduled Interviews</h2>
              <p className='text-[11px] text-gray-500 mt-0.5'>Admin-planned interviews and upcoming rounds</p>
            </div>
            {user?.isAdmin && (
              <button
                className='h-10 flex items-center justify-center gap-2 bg-gradient-to-r from-[#4be9e9] to-[#24aaff] text-sm font-semibold text-white px-5 py-2 rounded-full hover:bg-black hover:text-white transition-colors cursor-pointer hover:shadow-xl hover:shadow-cyan-300'
                onClick={() => {
                  setEditingScheduledInterview(null);
                  setIsScheduleModalOpen(true);
                }}
              >
                <LuPlus className='text-xl text-white' />
                Schedule Interview
              </button>
            )}
          </div>

          {scheduledInterviews.length === 0 ? (
            <p className='text-center text-gray-500'>No scheduled interviews.</p>
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              {scheduledInterviews.map((item) => {
                const totalRounds = item.rounds?.length || 0;
                const currentRoundIndex = item.currentRoundIndex ?? 0;
                const totalQuestions = item.totalQuestions || 0;
                const currentQuestionIndex = item.currentQuestionIndex ?? 0;
                const roundsProgress = totalRounds > 0 ? ((currentRoundIndex + 1) / totalRounds) * 100 : 0;
                const questionProgress = totalQuestions > 0 ? ((currentQuestionIndex + 1) / totalQuestions) * 100 : 0;
                const progress = questionProgress || roundsProgress;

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
                          {item.status ? item.status.replace('_', ' ') : 'Scheduled'}
                        </span>
                      </div>
                      <p className='text-xs text-gray-600 mb-1'>
                        {user?.isAdmin ? item.candidateName || 'Candidate' : user?.name}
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
                          <div className='flex gap-1 mt-1'>
                            {item.rounds.map((round, idx) => (
                              <span
                                key={idx}
                                className={`px-2 py-0.5 rounded-full text-[10px] border ${
                                  idx === currentRoundIndex
                                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                                    : idx < currentRoundIndex
                                    ? 'bg-green-50 border-green-300 text-green-700'
                                    : 'bg-gray-50 border-gray-200 text-gray-500'
                                }`}
                              >
                                {round.name}
                              </span>
                            ))}
                          </div>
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
                      {user?.isAdmin ? (
                        <div className='flex gap-2'>
                          <button
                            className='text-[11px] px-2 py-1 rounded border border-gray-300 hover:bg-gray-50'
                            onClick={() => {
                              setEditingScheduledInterview(item);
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
                                fetchScheduledInterviews();
                              } catch (error) {
                                console.error('Failed to delete scheduled interview', error);
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      ) : (
                        <>
                          {item.status === 'scheduled' && (
                            <button
                              className='text-[11px] px-3 py-1 rounded-full bg-blue-600 text-white hover:bg-blue-700'
                              onClick={() => handleStartScheduledInterview(item)}
                            >
                              Start Interview
                            </button>
                          )}
                          {item.status === 'completed' && item.session && (
                            <button
                              className='text-[11px] px-3 py-1 rounded-full bg-emerald-600 text-white hover:bg-emerald-700'
                              onClick={() => navigate(`/interview-prep/${item.session}`)}
                            >
                              View Result
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Modal
        isOpen={openCreateModal}
        onClose={() =>{
          setOpenCreateModal(false);
        }}
        hideHeader>
          <div>
            <CreateSessionForm />
          </div>
        </Modal>
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => {
          setIsScheduleModalOpen(false);
          setEditingScheduledInterview(null);
        }}
        title='Schedule Interview'
      >
        <ScheduleInterviewForm
          initialData={editingScheduledInterview}
          onClose={() => {
            setIsScheduleModalOpen(false);
            setEditingScheduledInterview(null);
          }}
          onSaved={() => {
            fetchScheduledInterviews();
          }}
        />
      </Modal>
        <Modal
        isOpen={openCreateInterviewModal}
        onClose={() => setOpenCreateInterviewModal(false)}
        hideHeader
      >
        <div>
          <CreateInterviewForm onSuccess={() => {
            setOpenCreateInterviewModal(false);
            fetchAllInterviewSessions();
          }} interviewCount={onlyInterviewSessions.length} />
        </div>
      </Modal>
        <Modal
        isOpen={openDeleteAlert?.open}
        onClose={() =>{
          setOpenDeleteAlert({open:false, data: null});
        }}
        title="Delete Alert">
          <div className=''>
          <DeleteAlertContent
          content="Are you sure"
          onDelete={() =>deleteSession(openDeleteAlert.data)}/>
          </div>
        </Modal>
    </DashboardLayout>
  );
};

export default Dashboard;

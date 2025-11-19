import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../Inputs/Input';
import SpinnerLoader from '../../Loader/SpinnerLoader';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import Modal from '../../components/Modal';

const CreateInterviewForm = ({ onSuccess, interviewCount = 0 }) => {
  const [formData, setFormData] = useState({
    role: '',
    experience: '',
    topicsToFocus: '',
    description: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [showLimitModal, setShowLimitModal] = useState(false);

  const handleChange = (key, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [key]: value,
    }));
  };

  // Check interview session limit before allowing creation
  const interviewLimitReached = () => interviewCount >= 3;

  const handleCreateInterview = async (e) => {
    e.preventDefault();
    if (interviewLimitReached()) {
      setShowLimitModal(true);
      return;
    }
    const { role, experience, topicsToFocus } = formData;
    if (!role || !experience || !topicsToFocus) {
      setError('Please fill all the required fields.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const aiResponse = await axiosInstance.post(API_PATHS.AI.GENERATE_QUESTIONS, {
        role,
        experience,
        topicsToFocus: topicsToFocus.split(',').map((t) => t.trim()).filter(Boolean),
        numberOfQuestions: 10,
      });
      const generatedQuestions = aiResponse.data?.result || [];
      const response = await axiosInstance.post(API_PATHS.SESSION.START_INTERVIEW, {
        ...formData,
        questions: generatedQuestions,
      });
      if (response.data?.session?._id) {
        if (onSuccess) onSuccess();
        navigate(`/interview-prep/${response.data?.session?._id}`);
      }
    } catch (error) {
      if (error.response && error.response.data.message) {
        setError(error.response.data.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='w-[90vw] md:w-[35vw] p-7 flex flex-col justify-center'>
      <h3 className='text-lg font-semibold text-black'>
        Start a Realtime Interview
      </h3>
      <p className='text-xs text-slate-700 mt-[5px] mb-3'>
        Fill out a few quick details and unlock your personalized realtime interview!
      </p>
      <form onSubmit={handleCreateInterview} className='flex flex-col gap-3'>
        <Input
          value={formData.role}
          onChange={({ target }) => handleChange('role', target.value)}
          label='Target Role'
          placeholder='(e.g., Frontend Developer, UI/UX Designer, etc.)'
          type='text'
        />
        <Input
          value={formData.experience}
          onChange={({ target }) => handleChange('experience', target.value)}
          label='Years of Experience'
          placeholder='(e.g., 1year, 3years, 5+ years)'
          type='number'
        />
        <Input
          value={formData.topicsToFocus}
          onChange={({ target }) => handleChange('topicsToFocus', target.value)}
          label='Topics to Focus On'
          placeholder='(Comma-separated, e.g., React, Node.js, MongoDB)'
          type='text'
        />
        <Input
          value={formData.description}
          onChange={({ target }) => handleChange('description', target.value)}
          label='Description'
          placeholder='(Any specific goals or notes for this interview)'
          type='text'
        />
        {error && <p className='text-red-500 text-xs pb-2.5'>{error}</p>}
        <button
          type='submit'
          className='btn-primary w-full mt-2'
          disabled={isLoading}
        >
          {isLoading && <SpinnerLoader />} Start Interview
        </button>
      </form>
      <Modal isOpen={showLimitModal} onClose={() => setShowLimitModal(false)} hideHeader>
        <div className='p-6 text-center'>
          <h2 className='text-xl font-bold mb-2 text-red-600'>Limit Reached</h2>
          <p className='mb-4 text-gray-700'>You have used your 3 free realtime interviews. To unlock more, please upgrade your plan.</p>
          <button className='btn-primary mt-2' onClick={() => setShowLimitModal(false)}>Close</button>
        </div>
      </Modal>
    </div>
  );
};

export default CreateInterviewForm; 
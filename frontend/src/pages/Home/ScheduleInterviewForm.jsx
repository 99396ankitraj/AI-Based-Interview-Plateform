import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import Input from '../../Inputs/Input';
import SpinnerLoader from '../../Loader/SpinnerLoader';
import toast from 'react-hot-toast';

const DEFAULT_ROUNDS = [
  { value: 'HR', label: 'HR' },
  { value: 'Technical', label: 'Technical' },
  { value: 'Behavioral', label: 'Behavioral' },
];

const ScheduleInterviewForm = ({ initialData, onClose, onSaved }) => {
  const [candidates, setCandidates] = useState([]);
  const [formData, setFormData] = useState({
    candidateId: initialData?.candidate?._id || initialData?.candidate || '',
    role: initialData?.role || '',
    scheduledAt: initialData?.scheduledAt ? initialData.scheduledAt.slice(0, 16) : '',
    rounds: initialData?.rounds || [{ name: 'HR', questionCount: 3 }],
    notes: initialData?.notes || '',
    status: initialData?.status || 'scheduled',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCandidates = async () => {
      setIsLoading(true);
      try {
        const res = await axiosInstance.get(API_PATHS.AUTH.GET_USERS);
        setCandidates(res.data || []);
      } catch (error) {
        console.error('Failed to fetch candidates', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCandidates();
  }, []);

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleRoundChange = (index, key, value) => {
    setFormData(prev => {
      const updated = [...prev.rounds];
      updated[index] = { ...updated[index], [key]: value };
      return { ...prev, rounds: updated };
    });
  };

  const handleAddRound = () => {
    setFormData(prev => ({
      ...prev,
      rounds: [...prev.rounds, { name: 'Technical', questionCount: 3 }],
    }));
  };

  const handleRemoveRound = (index) => {
    setFormData(prev => ({
      ...prev,
      rounds: prev.rounds.filter((_, i) => i !== index),
    }));
  };

  const handleMoveRound = (index, direction) => {
    setFormData(prev => {
      const updated = [...prev.rounds];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= updated.length) return prev;
      const temp = updated[index];
      updated[index] = updated[newIndex];
      updated[newIndex] = temp;
      return { ...prev, rounds: updated };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.candidateId || !formData.rounds || formData.rounds.length === 0) {
      toast.error('Please select a candidate and at least one round.');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        candidate: formData.candidateId,
        role: formData.role,
        scheduledAt: formData.scheduledAt,
        rounds: formData.rounds.map(r => ({
          name: r.name,
          questionCount: Number(r.questionCount) || 0,
        })),
        notes: formData.notes,
        status: formData.status || 'scheduled',
      };

      if (initialData && initialData._id) {
        await axiosInstance.put(API_PATHS.SESSION.UPDATE_SCHEDULED_INTERVIEW(initialData._id), payload);
        toast.success('Scheduled interview updated');
      } else {
        await axiosInstance.post(API_PATHS.SESSION.CREATE_SCHEDULED_INTERVIEW, payload);
        toast.success('Interview scheduled');
      }
      if (onSaved) onSaved();
      if (onClose) onClose();
    } catch (error) {
      console.error('Failed to save scheduled interview', error);
      toast.error('Failed to save scheduled interview');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='w-[90vw] md:w-[40vw] p-6 flex flex-col gap-4'>
      <h3 className='text-lg font-semibold text-black mb-1'>
        {initialData ? 'Edit Scheduled Interview' : 'Schedule Interview'}
      </h3>
      <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
        <div>
          <label className='block text-xs font-semibold text-gray-700 mb-1'>Candidate</label>
          <select
            className='w-full border rounded px-3 py-2 text-sm'
            value={formData.candidateId}
            onChange={e => handleChange('candidateId', e.target.value)}
          >
            <option value=''>Select candidate</option>
            {candidates.map(c => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
        </div>

        <Input
          value={formData.role}
          onChange={({ target }) => handleChange('role', target.value)}
          label='Role / Position'
          placeholder='e.g., Frontend Developer'
          type='text'
        />

        <div>
          <label className='block text-xs font-semibold text-gray-700 mb-1'>Date & Time</label>
          <input
            type='datetime-local'
            className='w-full border rounded px-3 py-2 text-sm'
            value={formData.scheduledAt}
            onChange={e => handleChange('scheduledAt', e.target.value)}
          />
        </div>

        <div>
          <div className='flex items-center justify-between mb-1'>
            <label className='block text-xs font-semibold text-gray-700'>Rounds</label>
            <button
              type='button'
              className='text-xs text-blue-600 hover:underline'
              onClick={handleAddRound}
            >
              + Add Round
            </button>
          </div>
          <div className='flex flex-col gap-2 max-h-52 overflow-y-auto pr-1'>
            {formData.rounds.map((round, idx) => (
              <div
                key={idx}
                className='flex items-center gap-2 border rounded px-2 py-2 bg-gray-50'
              >
                <select
                  className='flex-1 border rounded px-2 py-1 text-xs'
                  value={round.name}
                  onChange={e => handleRoundChange(idx, 'name', e.target.value)}
                >
                  {DEFAULT_ROUNDS.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
                <input
                  type='number'
                  className='w-20 border rounded px-2 py-1 text-xs'
                  value={round.questionCount}
                  onChange={e => handleRoundChange(idx, 'questionCount', e.target.value)}
                  placeholder='# Qs'
                  min={0}
                />
                <div className='flex flex-col gap-1'>
                  <button
                    type='button'
                    className='text-[10px] px-2 py-0.5 rounded border border-gray-300 hover:bg-gray-100'
                    onClick={() => handleMoveRound(idx, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type='button'
                    className='text-[10px] px-2 py-0.5 rounded border border-gray-300 hover:bg-gray-100'
                    onClick={() => handleMoveRound(idx, 1)}
                  >
                    ↓
                  </button>
                </div>
                <button
                  type='button'
                  className='text-[10px] px-2 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50'
                  onClick={() => handleRemoveRound(idx)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className='block text-xs font-semibold text-gray-700 mb-1'>Notes (optional)</label>
          <textarea
            className='w-full border rounded px-3 py-2 text-sm'
            rows={3}
            value={formData.notes}
            onChange={e => handleChange('notes', e.target.value)}
            placeholder='Any special instructions or notes for this interview'
          />
        </div>

        {initialData && (
          <div>
            <label className='block text-xs font-semibold text-gray-700 mb-1'>Status</label>
            <select
              className='w-full border rounded px-3 py-2 text-sm'
              value={formData.status}
              onChange={e => handleChange('status', e.target.value)}
            >
              <option value='scheduled'>Scheduled</option>
              <option value='in_progress'>In Progress</option>
              <option value='completed'>Completed</option>
            </select>
          </div>
        )}

        <div className='flex justify-end gap-2 mt-2'>
          <button
            type='button'
            className='text-xs px-3 py-1.5 rounded border border-gray-300 hover:bg-gray-50'
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type='submit'
            className='btn-primary text-xs flex items-center gap-2'
            disabled={isSubmitting}
          >
            {isSubmitting && <SpinnerLoader />}
            {initialData ? 'Save Changes' : 'Schedule'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ScheduleInterviewForm;

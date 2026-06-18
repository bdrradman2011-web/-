import React, { useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { CheckCircle } from 'lucide-react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SubscriptionSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token } = useAuth();
  const sessionId = searchParams.get('session_id');

  const checkStatus = useCallback(async () => {
    try {
      await axios.get(`${API}/subscription/checkout-status/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Status check failed:', error);
    }
  }, [sessionId, token]);

  useEffect(() => {
    if (sessionId) {
      checkStatus();
    }
  }, [sessionId, checkStatus]);

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6">
      <div className="text-center">
        <CheckCircle size={80} className="text-[#22C55E] mx-auto mb-6" />
        <h1 className="text-3xl font-light mb-4">Payment Successful!</h1>
        <p className="text-[#A1A1AA] mb-8">Your subscription has been upgraded to Premium.</p>
        <button onClick={() => navigate('/dashboard')} className="btn-primary">
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default SubscriptionSuccess;

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Crown, Check } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Pricing = () => {
  const navigate = useNavigate();
  const { token } = useAuth();

  const handleUpgrade = async (packageId) => {
    try {
      const origin = window.location.origin;
      const response = await axios.post(
        `${API}/subscription/checkout`,
        { package_id: packageId, origin_url: origin },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      window.location.href = response.data.url;
    } catch (error) {
      toast.error('Failed to start checkout');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <nav className="glass-surface border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Shield size={32} className="text-[#D4AF37]" />
            <span className="text-2xl font-light">Smart Deal AI</span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-light mb-4">Choose Your Plan</h1>
          <p className="text-[#A1A1AA]">Upgrade to premium for unlimited analyses</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="card-luxury">
            <h3 className="text-2xl font-medium mb-2">Free</h3>
            <p className="text-[#A1A1AA] mb-6">5 analyses per day</p>
            <div className="text-4xl font-light mb-6">$0<span className="text-lg text-[#A1A1AA]">/month</span></div>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2 text-[#A1A1AA]">
                <Check size={20} className="text-[#22C55E]" />
                5 analyses daily
              </li>
              <li className="flex items-center gap-2 text-[#A1A1AA]">
                <Check size={20} className="text-[#22C55E]" />
                Basic AI analysis
              </li>
            </ul>
            <button className="btn-secondary w-full" onClick={() => navigate('/dashboard')}>
              Current Plan
            </button>
          </div>

          <div className="card-luxury border-2 border-[#D4AF37] relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#D4AF37] text-black px-4 py-1 rounded-full text-sm font-medium">
              Recommended
            </div>
            <h3 className="text-2xl font-medium mb-2 flex items-center gap-2">
              <Crown size={24} className="text-[#D4AF37]" />
              Premium
            </h3>
            <p className="text-[#A1A1AA] mb-6">Unlimited analyses</p>
            <div className="text-4xl font-light mb-6">$9.99<span className="text-lg text-[#A1A1AA]">/month</span></div>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2">
                <Check size={20} className="text-[#22C55E]" />
                Unlimited analyses
              </li>
              <li className="flex items-center gap-2">
                <Check size={20} className="text-[#22C55E]" />
                Advanced AI insights
              </li>
              <li className="flex items-center gap-2">
                <Check size={20} className="text-[#22C55E]" />
                Priority support
              </li>
            </ul>
            <button className="btn-primary w-full" onClick={() => handleUpgrade('monthly')}>
              Upgrade to Premium
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Pricing;

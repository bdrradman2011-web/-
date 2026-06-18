import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Heart, ArrowLeft, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AnalysisResult = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { token } = useAuth();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalysis = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/analysis/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalysis(response.data);
    } catch (error) {
      toast.error('Failed to load analysis');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, token, navigate]);

  useEffect(() => {
    loadAnalysis();
  }, [loadAnalysis]);

  const toggleFavorite = async () => {
    try {
      if (analysis.is_favorite) {
        await axios.delete(`${API}/favorites/remove/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Removed from favorites');
      } else {
        await axios.post(`${API}/favorites/add/${id}`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Added to favorites');
      }
      setAnalysis({ ...analysis, is_favorite: !analysis.is_favorite });
    } catch (error) {
      toast.error('Failed to update favorites');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-[#D4AF37]">Loading analysis...</div>
      </div>
    );
  }

  if (!analysis) return null;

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

      <main className="max-w-5xl mx-auto px-6 py-12">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-[#A1A1AA] hover:text-white transition-colors mb-8 flex items-center gap-2"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>

        <div className="card-luxury mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-light mb-2">{analysis.product_name}</h1>
              {analysis.product_link && (
                <a href={analysis.product_link} target="_blank" rel="noopener noreferrer" className="text-[#D4AF37] hover:underline text-sm">
                  View Product
                </a>
              )}
            </div>
            <button onClick={toggleFavorite} className="p-3 hover:bg-white/5 rounded-xl transition-colors">
              <Heart size={24} weight={analysis.is_favorite ? "fill" : "duotone"} className={analysis.is_favorite ? "text-[#EF4444]" : "text-[#A1A1AA]"} />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#050505] rounded-xl p-4">
              <p className="text-sm text-[#A1A1AA] mb-2">{t('analysis.overall')}</p>
              <p className="text-3xl font-semibold text-[#D4AF37]">{analysis.overall_score}/10</p>
            </div>
            <div className="bg-[#050505] rounded-xl p-4">
              <p className="text-sm text-[#A1A1AA] mb-2">{t('analysis.value')}</p>
              <p className="text-3xl font-semibold text-[#22C55E]">{analysis.value_score}/10</p>
            </div>
            <div className="bg-[#050505] rounded-xl p-4">
              <p className="text-sm text-[#A1A1AA] mb-2">{t('analysis.reliability')}</p>
              <p className="text-3xl font-semibold text-[#EAB308]">{analysis.reliability_score}/10</p>
            </div>
            <div className="bg-[#050505] rounded-xl p-4">
              <p className="text-sm text-[#A1A1AA] mb-2">{t('analysis.scamRisk')}</p>
              <p className="text-3xl font-semibold text-[#EF4444]">{analysis.scam_risk_score}%</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="card-luxury">
            <h3 className="text-xl font-medium mb-4 flex items-center gap-2">
              <CheckCircle size={24} className="text-[#22C55E]" />
              {t('analysis.pros')}
            </h3>
            <ul className="space-y-2">
              {analysis.pros.map((pro) => (
                <li key={`pro-${pro.substring(0, 50)}`} className="flex items-start gap-2 text-[#A1A1AA]">
                  <span className="text-[#22C55E] mt-1">•</span>
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card-luxury">
            <h3 className="text-xl font-medium mb-4 flex items-center gap-2">
              <XCircle size={24} className="text-[#EF4444]" />
              {t('analysis.cons')}
            </h3>
            <ul className="space-y-2">
              {analysis.cons.map((con) => (
                <li key={`con-${con.substring(0, 50)}`} className="flex items-start gap-2 text-[#A1A1AA]">
                  <span className="text-[#EF4444] mt-1">•</span>
                  <span>{con}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card-luxury mb-8">
          <h3 className="text-xl font-medium mb-4">{t('analysis.useCases')}</h3>
          <ul className="space-y-2">
            {analysis.use_cases.map((useCase) => (
              <li key={`usecase-${useCase.substring(0, 50)}`} className="flex items-start gap-2 text-[#A1A1AA]">
                <span className="text-[#D4AF37] mt-1">•</span>
                <span>{useCase}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="card-luxury">
            <h3 className="text-xl font-medium mb-4">{t('analysis.targetAudience')}</h3>
            <p className="text-[#A1A1AA]">{analysis.target_audience}</p>
          </div>

          <div className="card-luxury">
            <h3 className="text-xl font-medium mb-4">{t('analysis.avoidAudience')}</h3>
            <p className="text-[#A1A1AA]">{analysis.avoid_audience}</p>
          </div>
        </div>

        {analysis.alternatives.length > 0 && (
          <div className="card-luxury mb-8">
            <h3 className="text-xl font-medium mb-4">{t('analysis.alternatives')}</h3>
            <div className="space-y-4">
              {analysis.alternatives.map((alt) => (
                <div key={`alt-${alt.name}`} className="bg-[#050505] rounded-xl p-4">
                  <h4 className="font-medium mb-2">{alt.name}</h4>
                  <p className="text-sm text-[#A1A1AA]">{alt.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card-luxury">
          <h3 className="text-xl font-medium mb-4 flex items-center gap-2">
            <AlertTriangle size={24} className="text-[#D4AF37]" />
            {t('analysis.verdict')}
          </h3>
          <p className="text-[#A1A1AA] leading-relaxed">{analysis.verdict}</p>
        </div>
      </main>
    </div>
  );
};

export default AnalysisResult;

import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, Sparkles, Heart, LogOut, Globe, Crown } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, token, logout } = useAuth();
  const { language, changeLanguage } = useLanguage();
  const [analyses, setAnalyses] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [analysesRes, favoritesRes, subRes] = await Promise.all([
        axios.get(`${API}/analysis/history`, { headers }),
        axios.get(`${API}/favorites/list`, { headers }),
        axios.get(`${API}/subscription/status`, { headers })
      ]);

      setAnalyses(analysesRes.data);
      setFavorites(favoritesRes.data);
      setSubscription(subRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <nav className="glass-surface border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Shield size={32} className="text-[#D4AF37]" />
              <span className="text-2xl font-light">Smart Deal AI</span>
            </div>
            
            <div className="flex items-center gap-6">
              <button
                onClick={() => changeLanguage(language === 'en' ? 'ar' : 'en')}
                className="text-[#A1A1AA] hover:text-white transition-colors"
                data-testid="language-toggle"
              >
                <Globe size={24} />
              </button>
              
              <button
                onClick={handleLogout}
                className="text-[#A1A1AA] hover:text-white transition-colors flex items-center gap-2"
                data-testid="logout-btn"
              >
                <LogOut size={24} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="text-3xl font-light mb-2" data-testid="dashboard-welcome">
            {t('dashboard.welcome')}, {user?.full_name || user?.email}
          </h1>
          <p className="text-[#A1A1AA]">
            {subscription?.subscription_type === 'premium' 
              ? t('subscription.premium') + ' ' + t('subscription.premiumDesc')
              : `${subscription?.analyses_today || 0}/5 ${t('dashboard.usage')}`
            }
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card-luxury" data-testid="stats-analyses">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[#D4AF37]/10">
                <Sparkles size={32} className="text-[#D4AF37]" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{analyses.length}</p>
                <p className="text-sm text-[#A1A1AA]">{t('dashboard.history')}</p>
              </div>
            </div>
          </div>

          <div className="card-luxury" data-testid="stats-favorites">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[#EF4444]/10">
                <Heart size={32} className="text-[#EF4444]" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{favorites.length}</p>
                <p className="text-sm text-[#A1A1AA]">{t('dashboard.favorites')}</p>
              </div>
            </div>
          </div>

          <div className="card-luxury cursor-pointer" onClick={() => navigate('/pricing')} data-testid="stats-subscription">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[#22C55E]/10">
                <Crown size={32} className="text-[#22C55E]" />
              </div>
              <div>
                <p className="text-2xl font-semibold capitalize">{subscription?.subscription_type}</p>
                <p className="text-sm text-[#A1A1AA]">
                  {subscription?.subscription_type === 'premium' ? t('subscription.premiumDesc') : t('subscription.freeDesc')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <button
            onClick={() => navigate('/analysis')}
            className="btn-primary w-full sm:w-auto px-12 py-4 text-lg"
            data-testid="new-analysis-btn"
          >
            <Sparkles size={24} className="inline me-2" />
            {t('analysis.analyze')}
          </button>
        </div>

        <div>
          <h2 className="text-2xl font-light mb-6">{t('dashboard.history')}</h2>
          
          {loading ? (
            <div className="text-center py-12 text-[#A1A1AA]">Loading...</div>
          ) : analyses.length === 0 ? (
            <div className="card-luxury text-center py-12">
              <p className="text-[#A1A1AA] mb-4">No analyses yet. Start your first analysis!</p>
              <button onClick={() => navigate('/analysis')} className="btn-primary">
                {t('analysis.analyze')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {analyses.slice(0, 6).map((analysis) => (
                <div
                  key={analysis.id}
                  onClick={() => navigate(`/analysis/${analysis.id}`)}
                  className="card-luxury cursor-pointer"
                  data-testid={`analysis-card-${analysis.id}`}
                >
                  {analysis.product_image && (
                    <img 
                      src={analysis.product_image} 
                      alt={analysis.product_name}
                      className="w-full h-40 object-cover rounded-xl mb-4"
                    />
                  )}
                  <h3 className="font-medium mb-2 truncate">{analysis.product_name}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-[#A1A1AA]">{t('analysis.overall')}:</span>
                    <span className="text-[#D4AF37] font-semibold">{analysis.overall_score}/10</span>
                  </div>
                  <p className="text-xs text-[#71717A]">
                    {new Date(analysis.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Sparkles, Link2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Analysis = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { token, user } = useAuth();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    product_name: '',
    product_link: '',
    product_image: '',
    input_type: 'text'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.product_name && !formData.product_link) {
      toast.error('Please enter product name or link');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/analysis/create`,
        {
          ...formData,
          language:
            user?.language ||
            localStorage.getItem('language') ||
            'en'
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast.success('Analysis complete!');
      navigate(`/analysis/${response.data.id}`);
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        'Analysis failed';

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <nav className="glass-surface border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Shield size={32} className="text-[#D4AF37]" />
            <span className="text-2xl font-light">
              Smart Deal AI
            </span>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-light mb-4">
            {t('analysis.title')}
          </h1>
          <p className="text-[#A1A1AA]">
            {t('hero.subtitle')}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="card-luxury space-y-6"
          data-testid="analysis-form"
        >
          <div>
            <label className="block text-sm font-medium mb-2">
              {t('analysis.productName')}
            </label>

            <input
              type="text"
              className="input-luxury w-full"
              placeholder="iPhone 15 Pro Max"
              value={formData.product_name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  product_name: e.target.value
                })
              }
              data-testid="product-name-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              {t('analysis.productLink')}
            </label>

            <div className="relative">
              <input
                type="url"
                className="input-luxury w-full ps-12"
                placeholder="https://example.com/product"
                value={formData.product_link}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    product_link: e.target.value
                  })
                }
                data-testid="product-link-input"
              />

              <Link2
                size={20}
                className="absolute start-4 top-1/2 -translate-y-1/2 text-[#71717A]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-4 text-lg"
            data-testid="analyze-submit-btn"
          >
            {loading ? (
              <>
                <Sparkles
                  size={24}
                  className="inline me-2 animate-spin"
                />
                {t('analysis.analyzing')}
              </>
            ) : (
              <>
                <Sparkles
                  size={24}
                  className="inline me-2"
                />
                {t('analysis.analyze')}
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-[#A1A1AA] hover:text-white transition-colors"
            data-testid="back-to-dashboard-btn"
          >
            ← Back to Dashboard
          </button>
        </div>
      </main>
    </div>
  );
};

export default Analysis;
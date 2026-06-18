import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, Globe } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { login } = useAuth();
  const { language, changeLanguage } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(formData.email, formData.password);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 start-0 w-96 h-96 bg-[#D4AF37] rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 end-0 w-96 h-96 bg-[#D4AF37] rounded-full filter blur-3xl" />
      </div>

      {/* Language Toggle */}
      <button
        onClick={() => changeLanguage(language === 'en' ? 'ar' : 'en')}
        className="absolute top-6 end-6 text-[#A1A1AA] hover:text-white transition-colors"
        data-testid="language-toggle"
      >
        <Globe size={24} />
      </button>

      {/* Login Form */}
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <Shield size={40} className="text-[#D4AF37]" />
            <span className="text-3xl font-light">Smart Deal AI</span>
          </div>
          <h2 className="text-2xl font-light mb-2">{t('auth.login')}</h2>
          <p className="text-[#A1A1AA]">{t('hero.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="card-luxury space-y-6" data-testid="login-form">
          <div>
            <label className="block text-sm font-medium mb-2" htmlFor="email">
              {t('auth.email')}
            </label>
            <input
              id="email"
              type="email"
              required
              className="input-luxury w-full"
              placeholder="name@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              data-testid="login-email-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" htmlFor="password">
              {t('auth.password')}
            </label>
            <input
              id="password"
              type="password"
              required
              className="input-luxury w-full"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              data-testid="login-password-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
            data-testid="login-submit-btn"
          >
            {loading ? 'Loading...' : t('auth.login')}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-[#A1A1AA]">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-[#D4AF37] hover:underline" data-testid="login-register-link">
            {t('auth.register')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, Globe, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const Register = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { register, isConfigured } = useAuth();
  const { language, changeLanguage } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    console.log('[Register] Starting registration...');
    console.log('[Register] isConfigured:', isConfigured);
    console.log('[Register] Email:', formData.email);

    try {
      await register(formData.email, formData.password, formData.fullName, language);
      console.log('[Register] Registration successful!');
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('[Register] Registration failed:', error);
      console.error('[Register] Error message:', error.message);
      console.error('[Register] Full error:', JSON.stringify(error, null, 2));
      // Show the actual error message from auth
      toast.error(error.message || 'Registration failed. Please try again.');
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

      {/* Register Form */}
      <div className="w-full max-w-md relative z-10">
        {/* Configuration Warning */}
        {!isConfigured && (
          <div className="mb-6 bg-[#EAB308]/10 border border-[#EAB308]/30 rounded-xl p-4" data-testid="config-warning">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-[#EAB308] mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="text-[#EAB308] font-medium mb-1">Supabase Not Configured</p>
                <p className="text-[#A1A1AA] text-xs">
                  Authentication requires Supabase credentials. Please see <code className="text-[#D4AF37]">/app/SUPABASE_AUTH_SETUP.md</code> for setup instructions.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <Shield size={40} className="text-[#D4AF37]" />
            <span className="text-3xl font-light">Smart Deal AI</span>
          </div>
          <h2 className="text-2xl font-light mb-2">{t('auth.register')}</h2>
          <p className="text-[#A1A1AA]">{t('hero.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="card-luxury space-y-6" data-testid="register-form">
          <div>
            <label className="block text-sm font-medium mb-2" htmlFor="fullName">
              {t('auth.fullName')}
            </label>
            <input
              id="fullName"
              type="text"
              required
              className="input-luxury w-full"
              placeholder="John Doe"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              data-testid="register-name-input"
            />
          </div>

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
              data-testid="register-email-input"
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
              minLength={6}
              className="input-luxury w-full"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              data-testid="register-password-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
            data-testid="register-submit-btn"
          >
            {loading ? 'Creating Account...' : t('auth.register')}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-[#A1A1AA]">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-[#D4AF37] hover:underline" data-testid="register-login-link">
            {t('auth.login')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
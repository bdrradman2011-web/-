import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sparkles, Shield, TrendingUp, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

const Landing = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, changeLanguage, isRTL } = useLanguage();

  return (
    <div className="min-h-screen bg-[#050505] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 start-0 w-96 h-96 bg-[#D4AF37] rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 end-0 w-96 h-96 bg-[#D4AF37] rounded-full filter blur-3xl" />
      </div>

      {/* Navigation */}
      <nav className="glass-surface border-b border-white/10 sticky top-0 z-50" data-testid="landing-nav">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Shield size={32} className="text-[#D4AF37]" />
              <span className="text-2xl font-light tracking-tight">Smart Deal AI</span>
            </div>
            
            <div className="flex items-center gap-6">
              <button
                onClick={() => changeLanguage(language === 'en' ? 'ar' : 'en')}
                className="text-sm text-[#A1A1AA] hover:text-white transition-colors"
                data-testid="language-toggle"
              >
                <Globe size={24} />
              </button>
              
              <button
                onClick={() => navigate('/login')}
                className="text-sm text-[#A1A1AA] hover:text-white transition-colors"
                data-testid="nav-login-btn"
              >
                {t('nav.login')}
              </button>
              
              <button
                onClick={() => navigate('/register')}
                className="btn-primary text-sm"
                data-testid="nav-register-btn"
              >
                {t('nav.register')}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded-full px-6 py-2 mb-8">
            <Sparkles size={20} className="text-[#D4AF37]" />
            <span className="text-sm text-[#D4AF37]">AI-Powered Analysis</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tighter mb-6 leading-tight" data-testid="hero-title">
            {t('hero.title').split(' ').slice(0, -2).join(' ')}<br />
            <span className="text-gradient-gold">{t('hero.title').split(' ').slice(-2).join(' ')}</span>
          </h1>
          
          <p className="text-lg text-[#A1A1AA] max-w-2xl mx-auto mb-12" data-testid="hero-subtitle">
            {t('hero.subtitle')}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="btn-primary text-lg px-10 py-4"
              data-testid="hero-cta-btn"
            >
              {t('hero.cta')}
            </button>
            <button
              onClick={() => navigate('/login')}
              className="btn-secondary text-lg px-10 py-4"
              data-testid="hero-secondary-btn"
            >
              {t('hero.ctaSecondary')}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card-luxury"
            data-testid="feature-card-1"
          >
            <Shield size={48} className="text-[#D4AF37] mb-6" />
            <h3 className="text-xl font-medium mb-3">Scam Risk Detection</h3>
            <p className="text-[#A1A1AA]">Advanced AI analysis to protect you from scams and fraudulent products.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-luxury"
            data-testid="feature-card-2"
          >
            <TrendingUp size={48} className="text-[#D4AF37] mb-6" />
            <h3 className="text-xl font-medium mb-3">Value Assessment</h3>
            <p className="text-[#A1A1AA]">Get detailed value-for-money analysis with alternative product suggestions.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card-luxury"
            data-testid="feature-card-3"
          >
            <Sparkles size={48} className="text-[#D4AF37] mb-6" />
            <h3 className="text-xl font-medium mb-3">Professional Insights</h3>
            <p className="text-[#A1A1AA]">Receive comprehensive analysis with pros, cons, and expert recommendations.</p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-32">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center text-sm text-[#71717A]">
            © 2025 Smart Deal AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
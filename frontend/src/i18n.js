import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      nav: {
        home: 'Home',
        dashboard: 'Dashboard',
        pricing: 'Pricing',
        login: 'Login',
        register: 'Sign Up',
        logout: 'Logout'
      },
      hero: {
        title: 'AI-Powered Product Analysis',
        subtitle: 'Make smarter purchase decisions with professional AI analysis',
        cta: 'Start Free Analysis',
        ctaSecondary: 'View Demo'
      },
      analysis: {
        title: 'Analyze Your Product',
        productName: 'Product Name',
        productLink: 'Product Link (Optional)',
        uploadImage: 'Upload Image',
        analyze: 'Analyze Now',
        analyzing: 'Analyzing...',
        overall: 'Overall Score',
        value: 'Value for Money',
        reliability: 'Reliability',
        scamRisk: 'Scam Risk',
        pros: 'Pros',
        cons: 'Cons',
        useCases: 'Best Use Cases',
        targetAudience: 'Who Should Buy',
        avoidAudience: 'Who Should Avoid',
        alternatives: 'Alternative Products',
        verdict: 'Final Verdict'
      },
      subscription: {
        free: 'Free',
        premium: 'Premium',
        freeDesc: '5 analyses per day',
        premiumDesc: 'Unlimited analyses',
        upgrade: 'Upgrade to Premium',
        monthly: 'Monthly',
        yearly: 'Yearly',
        perMonth: '/month',
        perYear: '/year'
      },
      auth: {
        email: 'Email',
        password: 'Password',
        fullName: 'Full Name',
        login: 'Login',
        register: 'Create Account',
        forgotPassword: 'Forgot Password?',
        noAccount: "Don't have an account?",
        hasAccount: 'Already have an account?'
      },
      dashboard: {
        welcome: 'Welcome Back',
        history: 'Analysis History',
        favorites: 'Favorites',
        usage: 'Today\'s Usage',
        remaining: 'Remaining'
      }
    }
  },
  ar: {
    translation: {
      nav: {
        home: 'الرئيسية',
        dashboard: 'لوحة التحكم',
        pricing: 'الأسعار',
        login: 'تسجيل الدخول',
        register: 'إنشاء حساب',
        logout: 'تسجيل الخروج'
      },
      hero: {
        title: 'تحليل المنتجات بالذكاء الاصطناعي',
        subtitle: 'اتخذ قرارات شراء أذكى مع التحليل الاحترافي بالذكاء الاصطناعي',
        cta: 'ابدأ التحليل المجاني',
        ctaSecondary: 'عرض تجريبي'
      },
      analysis: {
        title: 'حلل منتجك',
        productName: 'اسم المنتج',
        productLink: 'رابط المنتج (اختياري)',
        uploadImage: 'رفع صورة',
        analyze: 'حلل الآن',
        analyzing: 'جاري التحليل...',
        overall: 'التقييم العام',
        value: 'القيمة مقابل المال',
        reliability: 'الموثوقية',
        scamRisk: 'خطر الاحتيال',
        pros: 'المميزات',
        cons: 'العيوب',
        useCases: 'أفضل حالات الاستخدام',
        targetAudience: 'من يجب أن يشتري',
        avoidAudience: 'من يجب أن يتجنب',
        alternatives: 'المنتجات البديلة',
        verdict: 'الحكم النهائي'
      },
      subscription: {
        free: 'مجاني',
        premium: 'بريميوم',
        freeDesc: '5 تحليلات يومياً',
        premiumDesc: 'تحليلات غير محدودة',
        upgrade: 'الترقية إلى بريميوم',
        monthly: 'شهري',
        yearly: 'سنوي',
        perMonth: '/شهر',
        perYear: '/سنة'
      },
      auth: {
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        fullName: 'الاسم الكامل',
        login: 'تسجيل الدخول',
        register: 'إنشاء حساب',
        forgotPassword: 'نسيت كلمة المرور؟',
        noAccount: 'ليس لديك حساب؟',
        hasAccount: 'لديك حساب بالفعل؟'
      },
      dashboard: {
        welcome: 'مرحباً بعودتك',
        history: 'سجل التحليلات',
        favorites: 'المفضلة',
        usage: 'الاستخدام اليوم',
        remaining: 'المتبقي'
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
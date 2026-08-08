import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { sendOtp } from '../utils/api';
import { Sprout, Phone, Lock, User, ArrowRight, CheckCircle2, Globe } from 'lucide-react';
import './LoginPage.css';

export default function LoginPage() {
  const { t, lang, setLang, languages } = useLanguage();
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoHint, setDemoHint] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (mobile.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const res = await sendOtp(mobile);
      if (res.success) {
        setStep(2);
        setDemoHint(res.hint);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const res = await login(mobile, otp, name);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-content">
        <div className="login-header animate-fade-in-up">
          <div className="login-logo">
            <Sprout size={40} />
          </div>
          <h1>{t('appTitle')}</h1>
          <p>{t('smartFarming')}</p>
        </div>

        <div className="glass-card login-card animate-scale-in">
          <div className="login-lang-bar" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-3)' }}>
            <div className="language-selector-wrapper">
              <Globe size={14} className="lang-icon" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="language-select"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.native}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && <div className="login-error">{error}</div>}
          
          {step === 1 ? (
            <form onSubmit={handleSendOtp} className="login-form">
              <h3>{t('welcomeFarmer')}</h3>
              <p className="login-subtitle">{t('enterMobileSub')}</p>
              
              <div className="input-group">
                <label><Phone size={14} /> {t('mobileNumber')}</label>
                <div className="mobile-input-wrapper">
                  <span className="country-code">+91</span>
                  <input
                    type="tel"
                    className="input-field"
                    placeholder="9876543210"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    autoFocus
                  />
                </div>
              </div>

              <div className="input-group" style={{ marginTop: 'var(--space-2)' }}>
                <label><User size={14} /> {t('fullName')}</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary login-btn"
                disabled={loading || mobile.length !== 10}
              >
                {loading ? <div className="spinner spinner-sm" /> : t('getOtp')}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="login-form">
              <h3>{t('verifyOtp')}</h3>
              <p className="login-subtitle">
                {t('codeSentTo')} {mobile}
                <button type="button" className="btn-link" onClick={() => setStep(1)}>Edit</button>
              </p>
              
              <div className="input-group otp-group">
                <label><Lock size={14} /> {t('enterOtp')}</label>
                <input
                  type="text"
                  className="input-field otp-input"
                  placeholder="------"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  autoFocus
                />
                {demoHint && <p className="demo-hint"><CheckCircle2 size={12} /> {demoHint}</p>}
              </div>

              <button 
                type="submit" 
                className="btn btn-primary login-btn"
                disabled={loading || otp.length !== 6}
              >
                {loading ? <div className="spinner spinner-sm" /> : t('verifyLogin')}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>
          )}
        </div>

        <div className="login-features animate-fade-in stagger-3">
          <div className="feature-item">
            <span className="feature-icon">🌱</span>
            <span>{t('cropRecommendationsFeat')}</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🔍</span>
            <span>{t('diseaseDetectionFeat')}</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🌦️</span>
            <span>{t('climateAnalysisFeat')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

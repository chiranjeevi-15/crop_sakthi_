import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRecommendation } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { ArrowLeft, Send } from 'lucide-react';
import StepIndicator from '../components/StepIndicator';
import LocationPicker from '../components/LocationPicker';
import SoilInputForm from '../components/SoilInputForm';
import CropCard from '../components/CropCard';
import './RecommendPage.css';

export default function RecommendPage() {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [location, setLocation] = useState({ state: '', district: '', latitude: '', longitude: '', autoDetected: false });
  const [soilData, setSoilData] = useState({
    nitrogen: 60, phosphorus: 45, potassium: 40, ph: 6.5,
    temperature: 25, humidity: 60, rainfall: 150,
    soilTexture: 'loamy', organicMatter: 'medium', salinity: 'none'
  });
  
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const handleNext = () => setStep(2);
  const handleBack = () => setStep(1);

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = {
        state: location.state,
        district: location.district,
        latitude: location.latitude,
        longitude: location.longitude,
        location,
        ...soilData
      };
      const res = await getRecommendation(data);
      if (res.success) {
        setResults(res);
        setStep(3); // Results step
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(err.message || 'Failed to get recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { number: 1, label: t('stepLocation') },
    { number: 2, label: t('stepSoil') },
    { number: 3, label: t('stepResults') }
  ];

  return (
    <div className="page-content container">
      <div className="recommend-header animate-fade-in-up">
        <button className="btn-icon" onClick={() => step === 1 ? navigate(-1) : step === 3 ? setStep(2) : handleBack()} aria-label="Back">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1>{t('cropRecTitle')}</h1>
          <p>{t('cropRecSub')}</p>
        </div>
      </div>

      <StepIndicator steps={steps} currentStep={step} />

      <div className="recommend-content animate-fade-in">
        {error && <div className="error-banner">{error}</div>}

        {step === 1 && (
          <div className="glass-card form-card">
            <h3>{t('farmLocationQ')}</h3>
            <p className="subtitle">{t('farmLocationSub')}</p>
            <LocationPicker value={location} onChange={setLocation} />
            <div className="form-actions">
              <button 
                className="btn btn-primary" 
                onClick={handleNext}
                disabled={!(location.autoDetected || (location.latitude && location.longitude) || (location.state && location.district))}
              >
                {t('continueBtn')} <Send size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="glass-card form-card">
            <h3>{t('soilClimateData')}</h3>
            <p className="subtitle">{t('soilClimateSub')}</p>
            <SoilInputForm values={soilData} onChange={setSoilData} />
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={handleBack}>{t('backBtn')}</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                {loading ? <div className="spinner spinner-sm" /> : t('analyzeRecommend')}
              </button>
            </div>
          </div>
        )}

        {step === 3 && results && (
          <div className="results-container">
            <div className="results-header">
              <h2>{t('topMatches')}</h2>
              <p>{t('basedOnLocation')} ({location.district || location.state || 'GPS Location'})</p>
            </div>
            
            <div className="recommendations-list">
              {results.recommendations.map((res, idx) => (
                <CropCard key={res.crop.id} result={res} rank={idx} />
              ))}
            </div>

            <div className="form-actions center">
              <button className="btn btn-secondary" onClick={() => setStep(2)}>{t('adjustParams')}</button>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>{t('backToDashboard')}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

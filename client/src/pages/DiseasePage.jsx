import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { detectDisease } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { ArrowLeft, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';
import ConfidenceBar from '../components/ConfidenceBar';
import './DiseasePage.css';

export default function DiseasePage() {
  const { t } = useLanguage();
  const [image, setImage] = useState(null);
  const [cropName, setCropName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleAnalyze = async () => {
    if (!image || !cropName.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const res = await detectDisease(cropName.trim(), image);
      if (res.success) {
        setResult(res);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(err.message || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  // Get the top detection from results
  const topDetection = result?.detections?.[0] || null;

  return (
    <div className="page-content container">
      <div className="disease-header animate-fade-in-up">
        <button className="btn-icon" onClick={() => result ? setResult(null) : navigate(-1)} aria-label="Back">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1>{t('diseaseTitle')}</h1>
          <p>{t('diseaseSub')}</p>
        </div>
      </div>

      <div className="disease-content animate-fade-in">
        {error && <div className="error-banner">{error}</div>}

        {!result ? (
          <div className="glass-card upload-card">
            <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
              <label>{t('cropNameLabel')}</label>
              <input
                type="text"
                className="input-field"
                placeholder={t('cropNamePlaceholder')}
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
              />
            </div>

            <ImageUploader onImageSelect={setImage} selectedImage={image} />
            
            <div className="upload-actions">
              <button 
                className="btn btn-primary" 
                onClick={handleAnalyze} 
                disabled={!image || !cropName.trim() || loading}
              >
                {loading ? <div className="spinner spinner-sm" /> : t('analyzeImage')}
              </button>
            </div>
            
            <div className="upload-tips">
              <Info size={16} />
              <span>{t('analyzeTip')}</span>
            </div>
          </div>
        ) : topDetection ? (
          <div className="glass-card result-card animate-scale-in">
            <div className="result-header">
              {topDetection.disease.id === 'healthy' ? (
                <CheckCircle size={48} color="var(--color-primary-400)" />
              ) : (
                <AlertTriangle size={48} color="var(--color-accent-400)" />
              )}
              <h2>{topDetection.disease.name}</h2>
              <div className="result-confidence">
                <ConfidenceBar value={topDetection.confidence} label={t('aiConfidence')} />
              </div>
            </div>

            <div className="result-body">
              {topDetection.symptoms && topDetection.symptoms.length > 0 && (
                <div className="result-section">
                  <h4>{t('symptomsLookFor')}</h4>
                  <ul className="symptoms-list">
                    {topDetection.symptoms.map((sym, i) => (
                      <li key={i}>{sym}</li>
                    ))}
                  </ul>
                </div>
              )}

              {topDetection.treatment && topDetection.disease.id !== 'healthy' && (
                <div className="result-section treatment-section">
                  <h4>{t('recTreatment')}</h4>
                  <div className="treatment-grid">
                    {topDetection.treatment.chemical && (
                      <div className="treatment-box chemical">
                        <h5>{t('chemicalControl')}</h5>
                        <p>{topDetection.treatment.chemical}</p>
                      </div>
                    )}
                    {topDetection.treatment.organic && (
                      <div className="treatment-box organic">
                        <h5>{t('organicControl')}</h5>
                        <p>{topDetection.treatment.organic}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {topDetection.prevention && topDetection.prevention.length > 0 && (
                <div className="result-section">
                  <h4>{t('prevention')}</h4>
                  <ul className="symptoms-list">
                    {topDetection.prevention.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="result-actions">
              <button className="btn btn-secondary" onClick={() => { setResult(null); setImage(null); setCropName(''); }}>
                {t('analyzeAnother')}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

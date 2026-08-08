import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Leaf, Bug, ArrowRight, Droplets, Sun, Wind } from 'lucide-react';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const stats = user?.stats || { totalRecommendations: 0, totalDiseaseDetections: 0 };

  return (
    <div className="page-content container">
      <div className="page-header animate-fade-in-up">
        <h1>{t('welcomeBack')}, {user?.name || 'Farmer'}! 👋</h1>
        <p>{t('whatsHappening')}</p>
      </div>

      <div className="dashboard-grid">
        {/* Main Actions */}
        <div className="dashboard-main-actions animate-fade-in stagger-1">
          <Link to="/recommend" className="action-card action-card-primary">
            <div className="action-card-bg"></div>
            <div className="action-card-content">
              <div className="action-icon-wrapper">
                <Leaf size={32} />
              </div>
              <div>
                <h3>{t('newCropRec')}</h3>
                <p>{t('newCropRecSub')}</p>
              </div>
            </div>
            <ArrowRight className="action-arrow" />
          </Link>

          <Link to="/disease" className="action-card action-card-accent">
            <div className="action-card-bg"></div>
            <div className="action-card-content">
              <div className="action-icon-wrapper">
                <Bug size={32} />
              </div>
              <div>
                <h3>{t('diseaseAiDetect')}</h3>
                <p>{t('diseaseAiDetectSub')}</p>
              </div>
            </div>
            <ArrowRight className="action-arrow" />
          </Link>
        </div>

        {/* Stats & Quick Info */}
        <div className="dashboard-sidebar animate-fade-in stagger-2">
          <div className="glass-card stat-card">
            <div className="stat-header">
              <h4>{t('yourActivity')}</h4>
              <Link to="/history" className="btn-link">{t('viewAll')}</Link>
            </div>
            <div className="stat-grid">
              <div className="stat-item">
                <div className="stat-value">{stats.totalRecommendations}</div>
                <div className="stat-label">{t('totalRecs')}</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{stats.totalDiseaseDetections}</div>
                <div className="stat-label">{t('totalDiagnoses')}</div>
              </div>
            </div>
          </div>

          <div className="glass-card weather-widget">
            <h4>{t('currentWeather')}</h4>
            <div className="weather-info">
              <Sun size={48} color="var(--color-accent-400)" />
              <div className="weather-temp">
                <span className="temp-value">32°C</span>
                <span className="temp-desc">{t('sunnyClear')}</span>
              </div>
            </div>
            <div className="weather-details">
              <div className="w-detail"><Droplets size={14} /> 45% {t('humidity')}</div>
              <div className="w-detail"><Wind size={14} /> 12 km/h {t('wind')}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

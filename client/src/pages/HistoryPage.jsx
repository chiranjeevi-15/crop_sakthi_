import { useState, useEffect } from 'react';
import { getRecommendationHistory, getDiseaseHistory } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { History as HistoryIcon, Clock, Leaf, Bug } from 'lucide-react';
import './HistoryPage.css';

export default function HistoryPage() {
  const { t } = useLanguage();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const [recRes, disRes] = await Promise.all([
          getRecommendationHistory().catch(() => ({ success: false })),
          getDiseaseHistory().catch(() => ({ success: false }))
        ]);

        const items = [];

        if (recRes.success && recRes.history) {
          recRes.history.forEach(item => {
            items.push({
              id: `rec-${item.id}`,
              type: 'recommendation',
              created_at: item.createdAt,
              inputs: { district: item.location?.district },
              results: { recommendations: item.results }
            });
          });
        }

        if (disRes.success && disRes.history) {
          disRes.history.forEach(item => {
            const topDetection = item.diagnosis?.detections?.[0];
            items.push({
              id: `dis-${item.id}`,
              type: 'disease',
              created_at: item.createdAt,
              results: {
                disease: topDetection?.disease || { name: item.cropName || 'Unknown' },
                confidence: topDetection?.confidence || 0
              }
            });
          });
        }

        // Sort by date descending
        items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setHistory(items);
      } catch (err) {
        console.error('Failed to load history:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, []);

  if (loading) {
    return <div className="page-content container center"><div className="spinner" /></div>;
  }

  return (
    <div className="page-content container">
      <div className="history-header animate-fade-in-up">
        <div className="header-icon"><HistoryIcon size={32} /></div>
        <div>
          <h1>{t('historyTitle')}</h1>
          <p>{t('historySub')}</p>
        </div>
      </div>

      <div className="history-timeline animate-fade-in stagger-1">
        {history.length === 0 ? (
          <div className="empty-state">
            <Clock size={48} color="var(--text-dim)" />
            <p>{t('noHistory')}</p>
          </div>
        ) : (
          history.map((item) => (
            <div key={item.id} className="history-item">
              <div className="history-line"></div>
              <div className={`history-marker ${item.type}`}>
                {item.type === 'recommendation' ? <Leaf size={16} /> : <Bug size={16} />}
              </div>
              <div className="glass-card history-card">
                <div className="history-card-header">
                  <span className={`badge ${item.type === 'recommendation' ? 'badge-primary' : 'badge-accent'}`}>
                    {item.type === 'recommendation' ? t('cropRecommendation') : t('diseaseAnalysis')}
                  </span>
                  <span className="history-date">
                    {new Date(item.created_at).toLocaleDateString('en-US', { 
                      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                    })}
                  </span>
                </div>
                
                {item.type === 'recommendation' ? (
                  <div className="history-content">
                    <h4>{t('topResult')}: {item.results.recommendations?.[0]?.crop?.name || 'N/A'}</h4>
                    <p>{t('basedOn')} {item.inputs.district || t('customLocation')} • {t('score')}: {item.results.recommendations?.[0]?.confidence || 'N/A'}%</p>
                  </div>
                ) : (
                  <div className="history-content">
                    <h4>{t('diagnosed')}: {item.results.disease?.name || 'Unknown'}</h4>
                    <p>{t('confidence')}: {item.results.confidence}%</p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

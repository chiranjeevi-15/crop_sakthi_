import { useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import ConfidenceBar from './ConfidenceBar';
import { ChevronDown, ChevronUp, Droplets, Thermometer, TrendingUp } from 'lucide-react';
import './CropCard.css';

export default function CropCard({ result, rank }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const { crop, confidence, scores, reasoning } = result;

  const radarData = [
    { param: t('soilNutrientsLabel'), value: scores.nutrients },
    { param: t('climateMatch'), value: scores.climate },
    { param: t('soilPropertiesLabel'), value: scores.soil },
    { param: t('seasonMatch'), value: scores.season },
  ];

  const rankBadge = rank === 0 ? 'badge-accent' : rank <= 2 ? 'badge-primary' : 'badge-info';

  return (
    <div className={`crop-card animate-fade-in-up stagger-${rank + 1} ${rank === 0 ? 'crop-card-top' : ''}`}>
      <div className="crop-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="crop-card-icon">{crop.icon}</div>
        <div className="crop-card-info">
          <div className="crop-card-title-row">
            <h3>{crop.name}</h3>
            <span className={`badge ${rankBadge}`}>
              {rank === 0 ? t('bestMatch') : `#${rank + 1}`}
            </span>
          </div>
          <div className="crop-card-meta">
            <span className="badge badge-primary">{crop.category}</span>
            <span className="badge badge-info">{crop.season}</span>
            <span className="crop-card-demand">
              <TrendingUp size={12} />
              {crop.marketDemand}
            </span>
          </div>
        </div>
        <div className="crop-card-confidence">
          <div className="crop-card-confidence-value">{confidence}%</div>
          <div className="crop-card-confidence-label">{t('matchScore')}</div>
        </div>
        <button className="crop-card-expand" aria-label="Toggle details">
          {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      <div className="crop-card-bar">
        <ConfidenceBar value={confidence} showLabel={false} />
      </div>

      {expanded && (
        <div className="crop-card-details animate-fade-in">
          <p className="crop-card-description">{crop.description}</p>
          
          <div className="crop-card-stats">
            <div className="crop-card-stat">
              <Thermometer size={14} />
              <span>{crop.growingPeriod}</span>
            </div>
            <div className="crop-card-stat">
              <Droplets size={14} />
              <span>{t('waterLabel')}: {crop.waterRequirement}</span>
            </div>
          </div>

          <div className="crop-card-grid">
            <div className="crop-card-scores">
              <h4>{t('suitabilityScores')}</h4>
              <ConfidenceBar value={scores.nutrients} label={t('soilNutrientsLabel')} />
              <ConfidenceBar value={scores.climate} label={t('climateMatch')} />
              <ConfidenceBar value={scores.soil} label={t('soilPropertiesLabel')} />
              <ConfidenceBar value={scores.season} label={t('seasonMatch')} />
            </div>
            <div className="crop-card-radar">
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(76, 175, 80, 0.15)" />
                  <PolarAngleAxis dataKey="param" tick={{ fill: '#6b8f72', fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    dataKey="value"
                    stroke="#4caf50"
                    fill="#4caf50"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="crop-card-reasoning">
            <h4>{t('aiAnalysis')}</h4>
            <ul>
              {reasoning.map((reason, i) => (
                <li key={i}>{reason}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

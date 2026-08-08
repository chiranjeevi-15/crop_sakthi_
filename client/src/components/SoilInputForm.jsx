import { useLanguage } from '../context/LanguageContext';
import './SoilInputForm.css';

const SOIL_TEXTURES = [
  { value: 'sandy', label: '🏜️ Sandy' },
  { value: 'loamy', label: '🌿 Loamy' },
  { value: 'clay', label: '🧱 Clay' },
  { value: 'silty', label: '💧 Silty' },
  { value: 'red', label: '🔴 Red Soil' },
  { value: 'black', label: '⬛ Black Soil' },
  { value: 'alluvial', label: '🏞️ Alluvial' }
];

const ORGANIC_LEVELS = [
  { value: 'very_low', label: 'Very Low (<0.5%)' },
  { value: 'low', label: 'Low (0.5-1%)' },
  { value: 'medium', label: 'Medium (1-2%)' },
  { value: 'high', label: 'High (2-3%)' },
  { value: 'very_high', label: 'Very High (>3%)' }
];

const SALINITY_LEVELS = [
  { value: 'none', label: 'None (0-2 dS/m)' },
  { value: 'low', label: 'Low (2-4 dS/m)' },
  { value: 'medium', label: 'Medium (4-8 dS/m)' },
  { value: 'high', label: 'High (8-16 dS/m)' },
  { value: 'very_high', label: 'Very High (>16 dS/m)' }
];

function SliderInput({ label, unit, min, max, step, value, onChange, icon, color }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="soil-slider-group">
      <div className="soil-slider-header">
        <span className="soil-slider-label">{icon} {label}</span>
        <span className="soil-slider-value" style={{ color: color || 'var(--color-primary-400)' }}>
          {value} {unit}
        </span>
      </div>
      <div className="soil-slider-track-wrapper">
        <input
          type="range"
          className="range-slider"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          style={{
            background: `linear-gradient(to right, ${color || 'var(--color-primary-500)'} 0%, ${color || 'var(--color-primary-500)'} ${pct}%, var(--bg-tertiary) ${pct}%, var(--bg-tertiary) 100%)`
          }}
        />
        <div className="soil-slider-range">
          <span>{min}</span>
          <span>{max}</span>
        </div>
      </div>
    </div>
  );
}

export default function SoilInputForm({ values, onChange }) {
  const { t } = useLanguage();

  function update(key, val) {
    onChange({ ...values, [key]: val });
  }

  return (
    <div className="soil-input-form">
      <div className="soil-section">
        <h4 className="soil-section-title">🧪 {t('soilNutrients')}</h4>
        <div className="soil-sliders-grid">
          <SliderInput label={t('nitrogenLabel')} unit="kg/ha" min={0} max={140} step={1}
            value={values.nitrogen} onChange={v => update('nitrogen', v)} icon="🟢" color="#4caf50" />
          <SliderInput label={t('phosphorusLabel')} unit="kg/ha" min={0} max={145} step={1}
            value={values.phosphorus} onChange={v => update('phosphorus', v)} icon="🔵" color="#42a5f5" />
          <SliderInput label={t('potassiumLabel')} unit="kg/ha" min={0} max={210} step={1}
            value={values.potassium} onChange={v => update('potassium', v)} icon="🟣" color="#ab47bc" />
          <SliderInput label={t('phLabel')} unit="" min={3.5} max={10} step={0.1}
            value={values.ph} onChange={v => update('ph', v)} icon="⚗️" color="#ffca28" />
        </div>
      </div>

      <div className="soil-section">
        <h4 className="soil-section-title">🌤️ {t('climateData')}</h4>
        <div className="soil-sliders-grid">
          <SliderInput label={t('temperatureLabel')} unit="°C" min={5} max={50} step={0.5}
            value={values.temperature} onChange={v => update('temperature', v)} icon="🌡️" color="#ef5350" />
          <SliderInput label={t('humidityLabel')} unit="%" min={10} max={100} step={1}
            value={values.humidity} onChange={v => update('humidity', v)} icon="💧" color="#29b6f6" />
          <SliderInput label={t('rainfallLabel')} unit="mm" min={10} max={300} step={1}
            value={values.rainfall} onChange={v => update('rainfall', v)} icon="🌧️" color="#26c6da" />
        </div>
      </div>

      <div className="soil-section">
        <h4 className="soil-section-title">🌍 {t('soilProperties')}</h4>
        <div className="soil-properties-grid">
          <div className="input-group">
            <label>{t('soilTexture')}</label>
            <select className="input-field" value={values.soilTexture}
              onChange={e => update('soilTexture', e.target.value)}>
              {SOIL_TEXTURES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>{t('organicMatter')}</label>
            <select className="input-field" value={values.organicMatter}
              onChange={e => update('organicMatter', e.target.value)}>
              {ORGANIC_LEVELS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>{t('salinityLevel')}</label>
            <select className="input-field" value={values.salinity}
              onChange={e => update('salinity', e.target.value)}>
              {SALINITY_LEVELS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

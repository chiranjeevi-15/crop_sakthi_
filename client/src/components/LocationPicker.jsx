import { useState, useEffect } from 'react';
import { getStates, getDistricts } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { MapPin, Navigation, Loader } from 'lucide-react';
import './LocationPicker.css';

export default function LocationPicker({ value, onChange }) {
  const { t } = useLanguage();
  const [mode, setMode] = useState('manual'); // 'auto' | 'manual'
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [loadingGps, setLoadingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');

  useEffect(() => {
    getStates().then(data => {
      if (data.success) setStates(data.states);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (value.state) {
      getDistricts(value.state).then(data => {
        if (data.success) setDistricts(data.districts);
      }).catch(() => {});
    } else {
      setDistricts([]);
    }
  }, [value.state]);

  function handleAutoDetect() {
    if (!navigator.geolocation) {
      setGpsError(t('gpsNotSupported'));
      return;
    }

    setLoadingGps(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({
          ...value,
          latitude: position.coords.latitude.toFixed(4),
          longitude: position.coords.longitude.toFixed(4),
          autoDetected: true
        });
        setLoadingGps(false);
        setMode('auto');
      },
      () => {
        setGpsError(t('gpsError'));
        setLoadingGps(false);
        setMode('manual');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }

  return (
    <div className="location-picker">
      <div className="location-mode-toggle">
        <button
          className={`location-mode-btn ${mode === 'auto' ? 'active' : ''}`}
          onClick={handleAutoDetect}
          disabled={loadingGps}
        >
          {loadingGps ? <Loader size={16} className="spin" /> : <Navigation size={16} />}
          {loadingGps ? t('detecting') : t('autoDetectGps')}
        </button>
        <button
          className={`location-mode-btn ${mode === 'manual' ? 'active' : ''}`}
          onClick={() => setMode('manual')}
        >
          <MapPin size={16} />
          {t('manualSelection')}
        </button>
      </div>

      {gpsError && <p className="location-error">{gpsError}</p>}

      {mode === 'auto' && value.latitude && (
        <div className="location-gps-result">
          <MapPin size={16} />
          <span>📍 {value.latitude}°N, {value.longitude}°E</span>
          <span className="badge badge-primary">{t('gpsDetected')}</span>
        </div>
      )}

      {mode === 'manual' && (
        <div className="location-manual-fields">
          <div className="input-group">
            <label><MapPin size={14} /> {t('stateLabel')}</label>
            <select
              className="input-field"
              value={value.state || ''}
              onChange={e => onChange({ ...value, state: e.target.value, district: '' })}
            >
              <option value="">{t('selectState')}</option>
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label><MapPin size={14} /> {t('districtLabel')}</label>
            <select
              className="input-field"
              value={value.district || ''}
              onChange={e => onChange({ ...value, district: e.target.value })}
              disabled={!value.state}
            >
              <option value="">{t('selectDistrict')}</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

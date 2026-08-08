import { useLanguage } from '../context/LanguageContext';
import { Cpu, Server, Code, Sprout } from 'lucide-react';

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="page-content container">
      <div className="animate-fade-in-up" style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
        <div style={{ display: 'inline-flex', padding: 'var(--space-4)', background: 'rgba(76, 175, 80, 0.1)', borderRadius: '24px', marginBottom: 'var(--space-4)' }}>
          <Sprout size={48} color="var(--color-primary-400)" />
        </div>
        <h1 style={{ fontSize: 'var(--text-4xl)', fontFamily: 'var(--font-display)' }}>{t('aboutTitle')}</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
          {t('aboutSub')}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-6)' }} className="animate-fade-in stagger-1">
        <div className="glass-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><Cpu size={20} color="var(--color-primary-400)" /> {t('theAlgorithm')}</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {t('algorithmDesc')}
          </p>
        </div>

        <div className="glass-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><Server size={20} color="var(--color-primary-400)" /> {t('backendArch')}</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {t('backendDesc')}
          </p>
        </div>

        <div className="glass-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><Code size={20} color="var(--color-primary-400)" /> {t('frontendDesign')}</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {t('frontendDesc')}
          </p>
        </div>
      </div>
      
      <div className="glass-card animate-fade-in stagger-2" style={{ marginTop: 'var(--space-8)', textAlign: 'center' }}>
        <h3>{t('builtForFuture')}</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
          {t('version')}
        </p>
      </div>
    </div>
  );
}

import './StepIndicator.css';

export default function StepIndicator({ steps, currentStep }) {
  return (
    <div className="step-indicator">
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isCompleted = stepNum < currentStep;
        const isActive = stepNum === currentStep;
        const labelText = typeof step === 'object' ? (step.label || step.name) : step;

        return (
          <div key={index} className="step-item">
            <div className={`step-circle ${isCompleted ? 'completed' : isActive ? 'active' : ''}`}>
              {isCompleted ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span>{stepNum}</span>
              )}
            </div>
            <span className={`step-label ${isActive ? 'active' : ''}`}>
              {labelText}
            </span>
            {index < steps.length - 1 && (
              <div className={`step-line ${isCompleted ? 'completed' : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

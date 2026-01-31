import { RiskAssessment, Dosha } from '@/types/ayurveda';
import { AlertCircle, CheckCircle, AlertTriangle, Info, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const riskColors = {
  low: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    bar: 'bg-green-500',
    icon: CheckCircle
  },
  medium: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-800',
    bar: 'bg-amber-500',
    icon: AlertTriangle
  },
  high: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    bar: 'bg-red-500',
    icon: AlertCircle
  }
};

const doshaLabels: Record<Dosha, string> = {
  vata: 'Vata',
  pitta: 'Pitta',
  kapha: 'Kapha'
};

interface RiskMeterProps {
  assessment: RiskAssessment;
  showExplanation?: boolean;
}

export function RiskMeter({ assessment, showExplanation = true }: RiskMeterProps) {
  const [expanded, setExpanded] = useState(false);
  const config = riskColors[assessment.level];
  const Icon = config.icon;

  return (
    <div className={`rounded-xl border ${config.border} ${config.bg} overflow-hidden`}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${config.text}`} />
            <h4 className="font-semibold text-foreground">{doshaLabels[assessment.dosha]} Risk</h4>
          </div>
          <span className={`text-sm font-medium px-2 py-0.5 rounded-full ${config.bg} ${config.text} border ${config.border}`}>
            {assessment.level.charAt(0).toUpperCase() + assessment.level.slice(1)}
          </span>
        </div>

        <div className="relative h-3 bg-white/60 rounded-full overflow-hidden mb-2">
          <div 
            className={`absolute left-0 top-0 h-full ${config.bar} transition-all duration-1000 ease-out rounded-full`}
            style={{ width: `${assessment.score}%` }}
          />
          <div className="absolute inset-0 flex">
            <div className="w-1/3 border-r border-white/40" />
            <div className="w-1/3 border-r border-white/40" />
          </div>
        </div>

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Low</span>
          <span>Moderate</span>
          <span>High</span>
        </div>
      </div>

      {showExplanation && (
        <>
          <button 
            onClick={() => setExpanded(!expanded)}
            className={`w-full px-4 py-2 flex items-center justify-between text-sm ${config.text} hover:bg-white/30 transition-colors border-t ${config.border}`}
          >
            <span className="flex items-center gap-1.5">
              <Info className="w-4 h-4" />
              Why this risk level?
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>

          {expanded && (
            <div className={`px-4 pb-4 ${config.bg}`}>
              <p className="text-sm text-foreground mb-3">{assessment.explanation}</p>
              
              {assessment.factors.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Contributing Factors:</p>
                  <ul className="space-y-1">
                    {assessment.factors.map((factor, i) => (
                      <li key={i} className="text-xs text-foreground flex items-start gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${config.bar} mt-1.5 flex-shrink-0`} />
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

interface RiskOverviewProps {
  assessments: RiskAssessment[];
}

export function RiskOverview({ assessments }: RiskOverviewProps) {
  const sortedAssessments = [...assessments].sort((a, b) => b.score - a.score);

  return (
    <div className="card-elevated p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Seasonal Dosha Risk</h3>
      
      <div className="space-y-4">
        {sortedAssessments.map((assessment) => (
          <RiskMeter key={assessment.dosha} assessment={assessment} />
        ))}
      </div>

      <div className="mt-4 pt-4 border-t">
        <p className="text-xs text-muted-foreground">
          Risk scores are calculated based on your constitutional type (Prakriti), current season (Ritu), and lifestyle factors. Higher scores indicate greater imbalance potential.
        </p>
      </div>
    </div>
  );
}

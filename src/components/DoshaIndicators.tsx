import { Dosha, RiskLevel } from '@/types/ayurveda';
import { Wind, Flame, Droplets, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';

interface DoshaCardProps {
  dosha: Dosha;
  percentage: number;
  isPrimary?: boolean;
  riskLevel?: RiskLevel;
  showRisk?: boolean;
}

const doshaConfig = {
  vata: {
    label: 'Vata',
    subtitle: 'Air & Space',
    icon: Wind,
    gradient: 'dosha-vata',
    bgLight: 'bg-vata-light',
    textColor: 'text-vata',
    qualities: ['Light', 'Cold', 'Dry', 'Mobile']
  },
  pitta: {
    label: 'Pitta',
    subtitle: 'Fire & Water',
    icon: Flame,
    gradient: 'dosha-pitta',
    bgLight: 'bg-pitta-light',
    textColor: 'text-pitta',
    qualities: ['Hot', 'Sharp', 'Light', 'Oily']
  },
  kapha: {
    label: 'Kapha',
    subtitle: 'Earth & Water',
    icon: Droplets,
    gradient: 'dosha-kapha',
    bgLight: 'bg-kapha-light',
    textColor: 'text-kapha',
    qualities: ['Heavy', 'Slow', 'Cool', 'Stable']
  }
};

const riskConfig = {
  low: { icon: CheckCircle, label: 'Low Risk', className: 'risk-indicator-low' },
  medium: { icon: AlertTriangle, label: 'Moderate', className: 'risk-indicator-medium' },
  high: { icon: AlertCircle, label: 'High Risk', className: 'risk-indicator-high' }
};

export function DoshaCard({ dosha, percentage, isPrimary, riskLevel, showRisk }: DoshaCardProps) {
  const config = doshaConfig[dosha];
  const Icon = config.icon;
  const risk = riskLevel ? riskConfig[riskLevel] : null;
  const RiskIcon = risk?.icon;

  return (
    <div className={`card-elevated p-6 relative overflow-hidden ${isPrimary ? 'ring-2 ring-primary/30' : ''}`}>
      {isPrimary && (
        <span className="absolute top-3 right-3 text-xs font-medium bg-primary text-primary-foreground px-2 py-1 rounded-full">
          Primary
        </span>
      )}
      
      <div className="flex items-start gap-4">
        <div className={`w-14 h-14 rounded-full ${config.gradient} flex items-center justify-center animate-pulse-glow`}>
          <Icon className="w-7 h-7 text-white" />
        </div>
        
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-foreground">{config.label}</h3>
          <p className="text-sm text-muted-foreground">{config.subtitle}</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-muted-foreground">Constitution</span>
          <span className={`text-lg font-semibold ${config.textColor}`}>{percentage}%</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div 
            className={`h-full ${config.gradient} transition-all duration-1000 ease-out rounded-full`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {showRisk && risk && RiskIcon && (
        <div className={`mt-4 flex items-center gap-2 px-3 py-2 rounded-lg border ${risk.className}`}>
          <RiskIcon className="w-4 h-4" />
          <span className="text-sm font-medium">{risk.label}</span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {config.qualities.map((q) => (
          <span 
            key={q}
            className={`text-xs px-2 py-1 rounded-full ${config.bgLight} ${config.textColor}`}
          >
            {q}
          </span>
        ))}
      </div>
    </div>
  );
}

interface DoshaBalanceProps {
  vata: number;
  pitta: number;
  kapha: number;
}

export function DoshaBalanceVisual({ vata, pitta, kapha }: DoshaBalanceProps) {
  const total = vata + pitta + kapha;
  const vataWidth = (vata / total) * 100;
  const pittaWidth = (pitta / total) * 100;
  const kaphaWidth = (kapha / total) * 100;

  return (
    <div className="card-elevated p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Dosha Balance</h3>
      
      <div className="flex h-6 rounded-full overflow-hidden mb-4">
        <div 
          className="dosha-vata transition-all duration-700"
          style={{ width: `${vataWidth}%` }}
        />
        <div 
          className="dosha-pitta transition-all duration-700"
          style={{ width: `${pittaWidth}%` }}
        />
        <div 
          className="dosha-kapha transition-all duration-700"
          style={{ width: `${kaphaWidth}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        {[
          { label: 'Vata', value: vata, color: 'text-vata' },
          { label: 'Pitta', value: pitta, color: 'text-pitta' },
          { label: 'Kapha', value: kapha, color: 'text-kapha' }
        ].map(({ label, value, color }) => (
          <div key={label}>
            <p className={`text-2xl font-bold ${color}`}>{Math.round(value)}%</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

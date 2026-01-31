import { Guidance } from '@/types/ayurveda';
import { UtensilsCrossed, Sun, Dumbbell, Calendar, Leaf } from 'lucide-react';

const categoryConfig = {
  diet: { icon: UtensilsCrossed, color: 'text-green-600', bg: 'bg-green-50' },
  lifestyle: { icon: Leaf, color: 'text-teal-600', bg: 'bg-teal-50' },
  exercise: { icon: Dumbbell, color: 'text-blue-600', bg: 'bg-blue-50' },
  routine: { icon: Sun, color: 'text-amber-600', bg: 'bg-amber-50' },
  herbs: { icon: Leaf, color: 'text-emerald-600', bg: 'bg-emerald-50' }
};

const priorityStyles = {
  essential: 'border-l-4 border-l-primary',
  recommended: 'border-l-4 border-l-amber-400',
  optional: ''
};

interface GuidanceCardProps {
  guidance: Guidance;
}

export function GuidanceCard({ guidance }: GuidanceCardProps) {
  const config = categoryConfig[guidance.category];
  const Icon = config.icon;

  return (
    <div className={`card-elevated p-5 ${priorityStyles[guidance.priority]}`}>
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-5 h-5 ${config.color}`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-foreground">{guidance.title}</h4>
            {guidance.priority === 'essential' && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full flex-shrink-0">
                Essential
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            {guidance.description}
          </p>
        </div>
      </div>
    </div>
  );
}

interface GuidanceListProps {
  guidanceList: Guidance[];
}

export function GuidanceList({ guidanceList }: GuidanceListProps) {
  const essential = guidanceList.filter(g => g.priority === 'essential');
  const recommended = guidanceList.filter(g => g.priority === 'recommended');
  const optional = guidanceList.filter(g => g.priority === 'optional');

  return (
    <div className="space-y-6">
      {essential.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Essential Recommendations
          </h3>
          <div className="space-y-3">
            {essential.map(g => <GuidanceCard key={g.id} guidance={g} />)}
          </div>
        </div>
      )}

      {recommended.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Recommended Practices
          </h3>
          <div className="space-y-3">
            {recommended.map(g => <GuidanceCard key={g.id} guidance={g} />)}
          </div>
        </div>
      )}

      {optional.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3">Optional Enhancements</h3>
          <div className="space-y-3">
            {optional.map(g => <GuidanceCard key={g.id} guidance={g} />)}
          </div>
        </div>
      )}
    </div>
  );
}

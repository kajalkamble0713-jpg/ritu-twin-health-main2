import { Cloud, Watch, Activity, Users, Zap, Brain } from 'lucide-react';

const futureFeatures = [
  {
    icon: Cloud,
    title: 'Weather Integration',
    description: 'Real-time weather data to enhance seasonal predictions',
    status: 'Planned'
  },
  {
    icon: Watch,
    title: 'Wearable Sensors',
    description: 'Integration with fitness trackers and health monitors',
    status: 'Future'
  },
  {
    icon: Brain,
    title: 'AI/ML Upgrade',
    description: 'Machine learning models for personalized predictions',
    status: 'Research'
  },
  {
    icon: Users,
    title: 'Physician Dashboard',
    description: 'Multi-patient management for practitioners',
    status: 'Planned'
  },
  {
    icon: Activity,
    title: 'Biomarker Integration',
    description: 'Lab results and health metrics analysis',
    status: 'Future'
  },
  {
    icon: Zap,
    title: 'Smart Reminders',
    description: 'Personalized daily routine notifications',
    status: 'Planned'
  }
];

export function FutureScope() {
  return (
    <div className="card-elevated p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Future Scope</h3>
        <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">
          Not Yet Implemented
        </span>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        These features represent planned enhancements and are not currently functional.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {futureFeatures.map((feature) => {
          const Icon = feature.icon;
          return (
            <div 
              key={feature.title}
              className="p-3 rounded-lg border border-dashed border-border bg-muted/30 opacity-60"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-medium text-foreground truncate">{feature.title}</h4>
                    <span className="text-xs bg-secondary px-1.5 py-0.5 rounded text-muted-foreground flex-shrink-0">
                      {feature.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{feature.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

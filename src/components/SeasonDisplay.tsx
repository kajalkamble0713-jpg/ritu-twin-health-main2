import { Ritu, RituInfo } from '@/types/ayurveda';
import { RITU_DATA, getCurrentRitu } from '@/lib/ayurveda-engine';
import { Sun, CloudRain, Leaf, Snowflake, Flower, Wind } from 'lucide-react';

const seasonIcons: Record<Ritu, typeof Sun> = {
  vasanta: Flower,
  grishma: Sun,
  varsha: CloudRain,
  sharad: Leaf,
  hemanta: Wind,
  shishira: Snowflake
};

const seasonColors: Record<Ritu, string> = {
  vasanta: 'from-green-400 to-emerald-500',
  grishma: 'from-amber-400 to-orange-500',
  varsha: 'from-blue-400 to-indigo-500',
  sharad: 'from-orange-400 to-red-400',
  hemanta: 'from-sky-400 to-blue-500',
  shishira: 'from-indigo-400 to-purple-500'
};

interface SeasonDisplayProps {
  currentRitu: Ritu;
  onSeasonChange?: (ritu: Ritu) => void;
}

export function SeasonDisplay({ currentRitu, onSeasonChange }: SeasonDisplayProps) {
  const info = RITU_DATA[currentRitu];
  const Icon = seasonIcons[currentRitu];

  return (
    <div className="card-elevated overflow-hidden">
      <div className={`bg-gradient-to-r ${seasonColors[currentRitu]} p-6`}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
            <Icon className="w-8 h-8 text-white" />
          </div>
          <div className="text-white">
            <p className="text-sm font-medium opacity-90">Current Season</p>
            <h3 className="text-2xl font-display font-bold">{info.displayName}</h3>
            <p className="text-sm opacity-80">{info.months}</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <p className="text-muted-foreground mb-4">{info.description}</p>
        
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-3 rounded-lg bg-red-50 border border-red-100">
            <p className="text-xs text-muted-foreground mb-1">Aggravates</p>
            <p className="font-semibold text-red-700 capitalize">{info.aggravatedDosha}</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-amber-50 border border-amber-100">
            <p className="text-xs text-muted-foreground mb-1">Accumulates</p>
            <p className="font-semibold text-amber-700 capitalize">{info.accumulatedDosha}</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-green-50 border border-green-100">
            <p className="text-xs text-muted-foreground mb-1">Pacifies</p>
            <p className="font-semibold text-green-700 capitalize">{info.pacifiedDosha}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {info.characteristics.map((char) => (
            <span 
              key={char}
              className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground"
            >
              {char}
            </span>
          ))}
        </div>

        {onSeasonChange && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Demo: Change Season</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(RITU_DATA) as Ritu[]).map((ritu) => {
                const RituIcon = seasonIcons[ritu];
                return (
                  <button
                    key={ritu}
                    onClick={() => onSeasonChange(ritu)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all ${
                      currentRitu === ritu 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                    }`}
                  >
                    <RituIcon className="w-3.5 h-3.5" />
                    <span className="capitalize">{ritu}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function SeasonTimeline({ currentRitu }: { currentRitu: Ritu }) {
  const seasons = Object.keys(RITU_DATA) as Ritu[];
  const currentIndex = seasons.indexOf(currentRitu);

  return (
    <div className="card-elevated p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Ritu Cycle</h3>
      
      <div className="relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-border" />
        
        <div className="relative flex justify-between">
          {seasons.map((ritu, index) => {
            const Icon = seasonIcons[ritu];
            const isActive = ritu === currentRitu;
            const isPast = index < currentIndex;
            
            return (
              <div key={ritu} className="flex flex-col items-center">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 ${
                    isActive 
                      ? `bg-gradient-to-r ${seasonColors[ritu]} text-white ring-4 ring-offset-2 ring-primary/20` 
                      : isPast 
                        ? 'bg-primary/20 text-primary'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <p className={`mt-2 text-xs capitalize ${isActive ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                  {ritu}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { DoshaCard, DoshaBalanceVisual } from '@/components/DoshaIndicators';
import { SeasonDisplay, SeasonTimeline } from '@/components/SeasonDisplay';
import { RiskOverview } from '@/components/RiskIndicators';
import { GuidanceList } from '@/components/GuidanceCards';
import { Disclaimer } from '@/components/Disclaimer';
import { FutureScope } from '@/components/FutureScope';
import { Prakriti, Ritu, Dosha } from '@/types/ayurveda';
import { 
  getCurrentRitu, 
  calculateSeasonalRisk, 
  generateGuidance,
  RITU_DATA 
} from '@/lib/ayurveda-engine';
import { User, Calendar, LayoutDashboard, Sparkles, Clock, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';

interface DashboardProps {
  prakriti: Prakriti;
  onReset: () => void;
  assessmentAnswers?: Record<string, number>;
}

export function Dashboard({ prakriti, onReset, assessmentAnswers = {} }: DashboardProps) {
  const [currentRitu, setCurrentRitu] = useState<Ritu>(getCurrentRitu());
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  
  // Get assessment answers from location state if not passed directly
  const answers = assessmentAnswers || (location.state?.assessmentAnswers as Record<string, number>) || {};
  
  const riskAssessments = useMemo(() => 
    calculateSeasonalRisk(prakriti, currentRitu),
    [prakriti, currentRitu]
  );

  const guidance = useMemo(() => 
    generateGuidance(prakriti, currentRitu, riskAssessments),
    [prakriti, currentRitu, riskAssessments]
  );

  const highestRisk = riskAssessments.reduce((max, current) => 
    current.score > max.score ? current : max
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-kapha flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-display font-bold text-foreground">AYUSH-Twin RituSense</h1>
                <p className="text-xs text-muted-foreground">Digital Twin Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {format(new Date(), 'MMMM d, yyyy')}
              </span>
              <Button variant="outline" size="sm" onClick={onReset}>
                <Settings className="w-4 h-4 mr-2" />
                Reset
              </Button>
              <Button variant="destructive" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Disclaimer Banner */}
        <div className="mb-6">
          <Disclaimer variant="banner" />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="card-elevated p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Primary Prakriti</p>
              <p className="text-xl font-bold text-foreground capitalize">{prakriti.primary}</p>
            </div>
          </div>

          <div className="card-elevated p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Season</p>
              <p className="text-xl font-bold text-foreground capitalize">{currentRitu}</p>
            </div>
          </div>

          <div className={`card-elevated p-4 flex items-center gap-4 ${
            highestRisk.level === 'high' ? 'ring-2 ring-red-200' :
            highestRisk.level === 'medium' ? 'ring-2 ring-amber-200' : ''
          }`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              highestRisk.level === 'high' ? 'bg-red-100' :
              highestRisk.level === 'medium' ? 'bg-amber-100' : 'bg-green-100'
            }`}>
              <LayoutDashboard className={`w-6 h-6 ${
                highestRisk.level === 'high' ? 'text-red-600' :
                highestRisk.level === 'medium' ? 'text-amber-600' : 'text-green-600'
              }`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Top Risk</p>
              <p className="text-xl font-bold text-foreground capitalize">
                {highestRisk.dosha} ({highestRisk.level})
              </p>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Digital Twin */}
          <div className="lg:col-span-2 space-y-6">
            <section>
              <h2 className="section-title mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </span>
                Your Digital Twin
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['vata', 'pitta', 'kapha'] as Dosha[]).map(dosha => {
                  const risk = riskAssessments.find(r => r.dosha === dosha);
                  return (
                    <DoshaCard
                      key={dosha}
                      dosha={dosha}
                      percentage={prakriti.scores[dosha]}
                      isPrimary={prakriti.primary === dosha}
                      riskLevel={risk?.level}
                      showRisk
                    />
                  );
                })}
              </div>

              <div className="mt-4">
                <DoshaBalanceVisual 
                  vata={prakriti.scores.vata}
                  pitta={prakriti.scores.pitta}
                  kapha={prakriti.scores.kapha}
                />
              </div>
            </section>

            <section>
              <h2 className="section-title mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-accent" />
                </span>
                Seasonal Risk Assessment
              </h2>
              <RiskOverview assessments={riskAssessments} />
            </section>

            <section>
              <h2 className="section-title mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-secondary-foreground" />
                </span>
                Preventive Guidance
              </h2>
              <GuidanceList guidanceList={guidance} />
            </section>
          </div>

          {/* Right Column - Season & Future */}
          <div className="space-y-6">
            <section>
              <h2 className="section-title mb-4">Current Ritu</h2>
              <SeasonDisplay 
                currentRitu={currentRitu}
                onSeasonChange={setCurrentRitu}
              />
            </section>

            <Button 
              onClick={() => navigate('/health-guidance', { 
                state: { prakriti, riskAssessments, assessmentAnswers: answers } 
              })}
              className="w-full mb-4"
              size="lg"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              View Health Practices
            </Button>

            <Button 
              variant="outline"
              onClick={() => navigate('/population-insights')}
              className="w-full mb-4"
              size="lg"
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              View Seasonal Health Trends
            </Button>

            <section>
              <SeasonTimeline currentRitu={currentRitu} />
            </section>

            <section>
              <div className="card-elevated p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-foreground">Twin History</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Your Digital Twin was created today. Historical snapshots will appear here as your twin evolves.
                </p>
                <div className="p-4 rounded-lg bg-muted/50 border border-dashed border-border text-center">
                  <p className="text-sm text-muted-foreground">No historical snapshots yet</p>
                </div>
              </div>
            </section>

            <section>
              <FutureScope />
            </section>
          </div>
        </div>

        {/* Footer Disclaimer */}
        <div className="mt-8 pt-6 border-t">
          <Disclaimer variant="footer" />
        </div>
      </main>
    </div>
  );
}

import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, AlertCircle, Zap, Heart, Leaf, Sparkles } from 'lucide-react';
import { Prakriti, RiskAssessment, Ritu, DynamicRecommendation } from '@/types/ayurveda';
import { generateDynamicHealthGuidance, getCurrentRitu } from '@/lib/ayurveda-engine';

interface LocationState {
  prakriti?: Prakriti;
  riskAssessments?: RiskAssessment[];
  assessmentAnswers?: Record<string, number>;
}

// Helper to infer lifestyle signals from assessment answers
function inferLifestyleSignals(answers: Record<string, number>) {
  let sleep: 'poor' | 'fair' | 'good' | 'excellent' = 'fair';
  let stress: 'low' | 'moderate' | 'high' = 'moderate';
  let exercise: 'low' | 'moderate' | 'high' = 'moderate';
  let diet: 'regular' | 'irregular' = 'regular';
  let digestion: 'weak' | 'moderate' | 'strong' = 'moderate';

  const answerCount = Object.keys(answers).length;
  if (answerCount > 0) {
    const avgAnswer = Object.values(answers).reduce((a, b) => a + b, 0) / answerCount;
    
    if (avgAnswer < 1) {
      sleep = 'poor';
      stress = 'high';
      exercise = 'low';
    } else if (avgAnswer < 2) {
      sleep = 'fair';
      stress = 'moderate';
      exercise = 'moderate';
    } else {
      sleep = 'good';
      stress = 'low';
      exercise = 'high';
    }

    const answerValues = Object.values(answers);
    const maxAnswer = Math.max(...answerValues);
    const minAnswer = Math.min(...answerValues);
    const spread = maxAnswer - minAnswer;

    digestion = spread > 1 ? 'weak' : spread < 0.5 ? 'strong' : 'moderate';
    diet = spread > 1 ? 'irregular' : 'regular';
  }

  return { sleep, stress, exercise, diet, digestion };
}

interface RecommendationCardProps {
  rec: DynamicRecommendation;
}

function RecommendationCard({ rec }: RecommendationCardProps) {
  const DOSHA_COLORS = {
    vata: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
    pitta: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
    kapha: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
  };
  
  const doshaColor = DOSHA_COLORS[rec.relatedDoshas[0] || 'vata'];
  
  const PRIORITY_COLORS = {
    essential: 'bg-red-100 text-red-700 border-red-300',
    recommended: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    optional: 'bg-green-100 text-green-700 border-green-300',
  };

  const SOURCE_ICONS = {
    'risk-assessment': { icon: '📊', label: 'Risk Assessment' },
    'lifestyle': { icon: '👤', label: 'Based on answers' },
    'seasonal': { icon: '🌍', label: 'Seasonal' },
  };

  return (
    <Card className={`border-2 ${doshaColor.border} hover:shadow-md transition`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1">
            <span className="text-3xl">{rec.icon}</span>
            <div className="flex-1">
              <CardTitle className={`text-lg ${doshaColor.text}`}>{rec.title}</CardTitle>
              <CardDescription className="mt-1">{rec.description}</CardDescription>
            </div>
          </div>
          <Badge className={PRIORITY_COLORS[rec.priority]}>
            {rec.priority.charAt(0).toUpperCase() + rec.priority.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-sm font-medium text-slate-700 mb-2">✅ Action:</p>
          <p className="text-sm text-slate-600">{rec.action}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {rec.triggers.map((trigger, idx) => (
            <Badge key={idx} variant="outline" className="text-xs">
              🎯 {trigger}
            </Badge>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t">
          {rec.sources.map(source => {
            const sourceInfo = SOURCE_ICONS[source];
            return (
              <Badge key={source} variant="secondary" className="text-xs">
                {sourceInfo.icon} {sourceInfo.label}
              </Badge>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default function HealthGuidance() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const state = location.state as LocationState | undefined;
  const prakriti = state?.prakriti;
  const riskAssessments = state?.riskAssessments || [];
  const assessmentAnswers = state?.assessmentAnswers || {};

  // Fallback values
  const fallbackPrakriti = prakriti || {
    primary: 'vata',
    secondary: null,
    scores: { vata: 52, pitta: 30, kapha: 18 },
    confidence: 75,
    assessedAt: new Date(),
  };

  const fallbackRisks: RiskAssessment[] =
    riskAssessments.length > 0
      ? riskAssessments
      : [
          {
            dosha: 'vata',
            score: 75,
            level: 'high',
            factors: ['High Vata score', 'Irregular routine'],
            explanation: 'Your constitution has strong Vata tendency.',
          },
          {
            dosha: 'pitta',
            score: 30,
            level: 'low',
            factors: [],
            explanation: 'Pitta is well-balanced.',
          },
          {
            dosha: 'kapha',
            score: 45,
            level: 'medium',
            factors: ['Moderate digestion'],
            explanation: 'Kapha shows mild elevation.',
          },
        ];

  // Infer lifestyle signals from answers
  const lifestyleSignals = inferLifestyleSignals(assessmentAnswers);
  const ritu = getCurrentRitu();

  // Generate fully dynamic guidance
  const guidance = generateDynamicHealthGuidance(fallbackPrakriti, fallbackRisks, lifestyleSignals, ritu);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 mb-4">Please log in to view personalized health guidance.</p>
            <Button onClick={() => navigate('/login')} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/landing')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-slate-900 flex-1 text-center">
            Your Personalized Health Guidance
          </h1>
          <div className="w-20" />
        </div>

        {/* Summary Card */}
        <Card className="mb-8 border-2 border-slate-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Your Health Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 rounded-lg bg-slate-100">
                <p className="text-xs text-slate-600">Primary Type</p>
                <p className="text-lg font-bold text-slate-900 capitalize">{fallbackPrakriti.primary}</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-100">
                <p className="text-xs text-slate-600">Secondary Type</p>
                <p className="text-lg font-bold text-slate-900 capitalize">
                  {fallbackPrakriti.secondary || 'None'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-100">
                <p className="text-xs text-slate-600">Current Season</p>
                <p className="text-lg font-bold text-slate-900 capitalize">{ritu}</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-100">
                <p className="text-xs text-slate-600">Focus Areas</p>
                <p className="text-lg font-bold text-slate-900">
                  {guidance.focusAreas.length} {guidance.focusAreas.length === 1 ? 'Dosha' : 'Doshas'}
                </p>
              </div>
            </div>

            {/* Focus Doshas */}
            <div className="pt-3 border-t">
              <p className="text-sm font-semibold text-slate-700 mb-2">⚠️ Focus Areas (HIGH/MEDIUM Risk):</p>
              <div className="flex flex-wrap gap-2">
                {guidance.focusAreas.map(area => {
                  const DOSHA_COLORS = {
                    vata: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
                    pitta: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
                    kapha: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
                  };
                  const color = DOSHA_COLORS[area.dosha];
                  return (
                    <div key={area.dosha} className={`p-2 rounded-lg border ${color.border} ${color.bg}`}>
                      <p className={`text-sm font-semibold ${color.text} capitalize`}>
                        {area.dosha}: {area.level} ({area.riskScore})
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-xs text-slate-600 pt-2">
              💡 Recommendations are tailored to your specific answers, constitutional type, and current season.
            </p>
          </CardContent>
        </Card>

        {/* Essential Actions */}
        {guidance.essentialActions.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-red-600" />
              <h2 className="text-2xl font-bold text-slate-900">Essential Actions</h2>
              <Badge className="bg-red-100 text-red-700">
                {guidance.essentialActions.length} {guidance.essentialActions.length === 1 ? 'item' : 'items'}
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guidance.essentialActions.map(rec => (
                <RecommendationCard key={rec.id} rec={rec} />
              ))}
            </div>
          </div>
        )}

        {/* Recommended Practices */}
        {guidance.recommendedPractices.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="w-5 h-5 text-yellow-600" />
              <h2 className="text-2xl font-bold text-slate-900">Recommended Practices</h2>
              <Badge className="bg-yellow-100 text-yellow-700">
                {guidance.recommendedPractices.length} {guidance.recommendedPractices.length === 1 ? 'item' : 'items'}
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guidance.recommendedPractices.map(rec => (
                <RecommendationCard key={rec.id} rec={rec} />
              ))}
            </div>
          </div>
        )}

        {/* Optional Enhancements */}
        {guidance.optionalEnhancements.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Leaf className="w-5 h-5 text-green-600" />
              <h2 className="text-2xl font-bold text-slate-900">Optional Enhancements</h2>
              <Badge className="bg-green-100 text-green-700">
                {guidance.optionalEnhancements.length} {guidance.optionalEnhancements.length === 1 ? 'item' : 'items'}
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guidance.optionalEnhancements.map(rec => (
                <RecommendationCard key={rec.id} rec={rec} />
              ))}
            </div>
          </div>
        )}

        {/* Seasonal Practices */}
        {guidance.seasonalPractices.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <h2 className="text-2xl font-bold text-slate-900">Seasonal Practices (Ritucharya)</h2>
              <Badge className="bg-blue-100 text-blue-700">
                {guidance.seasonalPractices.length} {guidance.seasonalPractices.length === 1 ? 'item' : 'items'}
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guidance.seasonalPractices.map(rec => (
                <RecommendationCard key={rec.id} rec={rec} />
              ))}
            </div>
          </div>
        )}

        {/* Medical Disclaimer */}
        <Card className="border-2 border-red-200 bg-red-50 mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-900">
              <AlertCircle className="w-5 h-5" />
              Important Medical Disclaimer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-red-800 leading-relaxed font-semibold">
              ⚠️ {guidance.disclaimer}
            </p>

            <div className="space-y-2 text-xs text-red-700 bg-white/50 border border-red-300 rounded p-3">
              <p>
                <strong>This guidance is NOT:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ml-1">
                <li>Medical diagnosis or treatment</li>
                <li>A replacement for professional healthcare</li>
                <li>A prescription or medical advice</li>
              </ul>
              <p className="mt-2">
                <strong>This guidance IS:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ml-1">
                <li>Educational and preventive information</li>
                <li>Based on your constitutional type and answers</li>
                <li>Meant to support wellness conversations with healthcare providers</li>
              </ul>
            </div>

            <p className="text-xs text-red-700 italic">
              Always consult with a qualified healthcare provider before starting any new health practice, especially if
              you have existing health conditions or take medications.
            </p>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center mb-8">
          <Button
            onClick={() => navigate('/landing')}
            variant="outline"
            className="flex items-center gap-2"
          >
            ← Back to Results
          </Button>
          <Button
            onClick={() => navigate('/twin-dashboard')}
            className="flex items-center gap-2"
          >
            Retake Assessment →
          </Button>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PrakritiAssessment } from '@/components/PrakritiAssessment';
import { Dashboard } from '@/components/Dashboard';
import { Prakriti } from '@/types/ayurveda';
import { getLatestAssessment } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function AssessmentPage() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const [prakriti, setPrakriti] = useState<Prakriti | null>(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load latest assessment on mount
  useEffect(() => {
    const loadLatestAssessment = async () => {
      if (!userId) {
        setIsLoading(false);
        return;
      }

      try {
        const assessment = await getLatestAssessment(userId);
        if (assessment) {
          // Convert backend format to Prakriti format
          const prakritiData: Prakriti = {
            primary: assessment.primary,
            secondary: assessment.secondary,
            scores: assessment.percentages,
            confidence: assessment.confidence,
            assessedAt: new Date(assessment.assessedAt),
          };
          setPrakriti(prakritiData);
        }
      } catch (error) {
        console.log('No previous assessment found, starting new one');
      } finally {
        setIsLoading(false);
      }
    };

    loadLatestAssessment();
  }, [userId]);

  const handleComplete = (result: Prakriti, answers?: Record<string, number>) => {
    setPrakriti(result);
    if (answers) {
      setAssessmentAnswers(answers);
    }
  };

  const handleReset = () => {
    setPrakriti(null);
    setAssessmentAnswers({});
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (prakriti) {
    return <Dashboard prakriti={prakriti} onReset={handleReset} assessmentAnswers={assessmentAnswers} />;
  }

  return <PrakritiAssessment onComplete={handleComplete} />;
}

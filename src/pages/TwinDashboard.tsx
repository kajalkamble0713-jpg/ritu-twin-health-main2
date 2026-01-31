import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dashboard } from "@/components/Dashboard";
import { Prakriti } from "@/types/ayurveda";
import { getLatestAssessment } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function TwinDashboardPage() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const [prakriti, setPrakriti] = useState<Prakriti | null>(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadLatestAssessment = async () => {
      if (!userId) {
        setIsLoading(false);
        return;
      }
      try {
        const assessment = await getLatestAssessment(userId);
        if (assessment) {
          const prakritiData: Prakriti = {
            primary: assessment.primary,
            secondary: assessment.secondary,
            scores: assessment.percentages,
            confidence: assessment.confidence,
            assessedAt: new Date(assessment.assessedAt),
          };
          setPrakriti(prakritiData);
          if (assessment.answers) {
            setAssessmentAnswers(assessment.answers as Record<string, number>);
          }
        }
      } catch {
      } finally {
        setIsLoading(false);
      }
    };
    loadLatestAssessment();
  }, [userId]);

  const handleReset = () => {
    navigate("/assess");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your Digital Twin dashboard...</p>
        </div>
      </div>
    );
  }

  if (prakriti) {
    return <Dashboard prakriti={prakriti} onReset={handleReset} assessmentAnswers={assessmentAnswers} />;
  }

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <Card>
          <CardContent className="pt-6">
            <p className="text-foreground font-medium mb-2">No assessment found</p>
            <p className="text-muted-foreground mb-4">
              Complete the questionnaire to generate your Digital Twin results.
            </p>
            <Button onClick={() => navigate("/assess")} className="w-full">
              Start Assessment
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

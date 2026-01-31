import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PRAKRITI_QUESTIONS, calculatePrakriti } from '@/lib/ayurveda-engine';
import { submitAssessment } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, CheckCircle, Loader } from 'lucide-react';
import { Prakriti } from '@/types/ayurveda';
import { useAuth } from '@/context/AuthContext';

interface PrakritiAssessmentProps {
  onComplete: (prakriti: Prakriti, answers?: Record<string, number>) => void;
}

export function PrakritiAssessment({ onComplete }: PrakritiAssessmentProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { userId } = useAuth();
  
  const totalQuestions = PRAKRITI_QUESTIONS.length;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;
  const question = PRAKRITI_QUESTIONS[currentQuestion];
  const selectedOption = answers[question.id];

  const handleSelect = (optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [question.id]: optionIndex
    }));
  };

  const handleNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleComplete = async () => {
    try {
      setIsSubmitting(true);
      
      // Calculate prakriti locally
      const prakriti = calculatePrakriti(answers);
      
      // Save to backend if user is logged in
      if (userId) {
        await submitAssessment(userId, answers, PRAKRITI_QUESTIONS);
      }
      
      // Complete assessment with answers
      onComplete(prakriti, answers);
    } catch (error) {
      console.error('Error submitting assessment:', error);
      // Still complete even if saving fails
      const prakriti = calculatePrakriti(answers);
      onComplete(prakriti, answers);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLastQuestion = currentQuestion === totalQuestions - 1;
  const canProceed = selectedOption !== undefined;
  const allAnswered = Object.keys(answers).length === totalQuestions;

  return (
    <div className="min-h-screen bg-gradient-subtle py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground">Prakriti Assessment</h1>
          <p className="text-muted-foreground mt-2">Discover your constitutional type</p>
        </div>

        <div className="card-elevated p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">{question.category}</span>
            <span className="text-sm font-medium text-foreground">
              {currentQuestion + 1} of {totalQuestions}
            </span>
          </div>
          
          <Progress value={progress} className="h-2 mb-6" />

          <h2 className="text-xl font-semibold text-foreground mb-6">
            {question.question}
          </h2>

          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleSelect(index)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  selectedOption === index
                    ? 'border-primary bg-primary/5 shadow-md'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    selectedOption === index 
                      ? 'border-primary bg-primary' 
                      : 'border-muted-foreground'
                  }`}>
                    {selectedOption === index && (
                      <CheckCircle className="w-3 h-3 text-primary-foreground" />
                    )}
                  </div>
                  <span className="text-foreground">{option.text}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentQuestion === 0 || isSubmitting}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {isLastQuestion ? (
            <Button
              onClick={handleComplete}
              disabled={!allAnswered || isSubmitting}
              className="flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  Complete Assessment
                  <CheckCircle className="w-4 h-4" />
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!canProceed || isSubmitting}
              className="flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>

        <div className="mt-6 flex justify-center gap-2">
          {PRAKRITI_QUESTIONS.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                index === currentQuestion
                  ? 'bg-primary scale-125'
                  : answers[PRAKRITI_QUESTIONS[index].id] !== undefined
                    ? 'bg-primary/50'
                    : 'bg-muted-foreground/30'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

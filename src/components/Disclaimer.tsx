import { AlertTriangle } from 'lucide-react';

interface DisclaimerProps {
  variant?: 'banner' | 'inline' | 'footer';
}

export function Disclaimer({ variant = 'banner' }: DisclaimerProps) {
  if (variant === 'footer') {
    return (
      <p className="text-xs text-muted-foreground text-center">
        This is a clinical decision support and preventive guidance tool. It does not provide diagnosis or treatment.
      </p>
    );
  }

  if (variant === 'inline') {
    return (
      <p className="text-sm text-amber-700 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
        <span>For educational and preventive guidance only. Not a diagnostic tool.</span>
      </p>
    );
  }

  return (
    <div className="disclaimer-banner flex items-start gap-3">
      <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <div>
        <p className="font-medium">Clinical Decision Support Tool</p>
        <p className="text-sm mt-0.5 opacity-90">
          This is a preventive guidance and decision-support system. It does not provide medical diagnosis or treatment recommendations. 
          Always consult qualified healthcare practitioners for personalized medical advice.
        </p>
      </div>
    </div>
  );
}

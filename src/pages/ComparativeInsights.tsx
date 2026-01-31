import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';

interface PatientData {
  _id: string;
  patientName: string;
  doshaType: string;
  age: number;
}

interface ComparisonData {
  patient: PatientData;
  prakriti: string;
  seasonalSensitivity: {
    vasanta: number;
    grishma: number;
    varsha: number;
    sharad: number;
    hemanta: number;
    shishira: number;
  };
  avgRisk: number;
  stabilityScore: number;
}

export default function ComparativeInsights() {
  const { toast } = useToast();
  const [patients, setPatients] = useState<PatientData[]>([]);
  const [selectedPatients, setSelectedPatients] = useState<[string | null, string | null]>([null, null]);
  const [comparisonData, setComparisonData] = useState<ComparisonData[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const userId = localStorage.getItem('userId');

  // Fetch all patients
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/patients?userId=${userId}`,
          {
            headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
          }
        );

        if (res.ok) {
          const data = await res.json();
          setPatients(data);
        }
      } catch (error) {
        console.error('Error fetching patients:', error);
      }
    };

    if (userId) {
      fetchPatients();
    }
  }, [userId]);

  // Compare patients
  const handleCompare = async () => {
    if (!selectedPatients[0] || !selectedPatients[1]) {
      toast({
        title: 'Error',
        description: 'Please select two patients to compare',
        variant: 'destructive',
      });
      return;
    }

    if (selectedPatients[0] === selectedPatients[1]) {
      toast({
        title: 'Error',
        description: 'Please select different patients',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      const comparisons: ComparisonData[] = [];

      for (const patientId of selectedPatients) {
        const patientRes = await fetch(
          `http://localhost:5000/api/patients/${patientId}?userId=${userId}`,
          {
            headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
          }
        );
        const patient = await patientRes.json();

        const snapshotsRes = await fetch(
          `http://localhost:5000/api/snapshots/patient/${patientId}?userId=${userId}`
        );
        const snapshots = await snapshotsRes.json();

        // Calculate seasonal sensitivity and average risk
        const seasonalSensitivity = {
          vasanta: 0,
          grishma: 0,
          varsha: 0,
          sharad: 0,
          hemanta: 0,
          shishira: 0,
        };

        let totalRisk = 0;
        let riskCount = 0;

        snapshots.forEach((snap: any) => {
          if (snap.doshaRisks) {
            const avgDosha =
              (snap.doshaRisks.vata?.score +
                snap.doshaRisks.pitta?.score +
                snap.doshaRisks.kapha?.score) /
              3;
            seasonalSensitivity[snap.ritu as keyof typeof seasonalSensitivity] = avgDosha;
            totalRisk += avgDosha;
            riskCount++;
          }
        });

        const avgRisk = riskCount > 0 ? totalRisk / riskCount : 0;
        const stabilityScore = calculateStability(seasonalSensitivity);

        comparisons.push({
          patient,
          prakriti: patient.doshaType,
          seasonalSensitivity,
          avgRisk,
          stabilityScore,
        });
      }

      setComparisonData(comparisons);
    } catch (error) {
      console.error('Error comparing patients:', error);
      toast({
        title: 'Error',
        description: 'Failed to compare patients',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate stability score (lower variance = higher stability)
  const calculateStability = (sensitivities: Record<string, number>): number => {
    const values = Object.values(sensitivities);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    // Convert to 0-100 scale (lower stdDev = higher stability)
    return Math.max(0, 100 - stdDev * 2);
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha) {
      case 'Vata':
        return 'bg-blue-100 text-blue-900 border-blue-300';
      case 'Pitta':
        return 'bg-orange-100 text-orange-900 border-orange-300';
      case 'Kapha':
        return 'bg-green-100 text-green-900 border-green-300';
      default:
        return 'bg-gray-100 text-gray-900 border-gray-300';
    }
  };

  const seasons = ['vasanta', 'grishma', 'varsha', 'sharad', 'hemanta', 'shishira'];
  const seasonNames: Record<string, string> = {
    vasanta: 'Spring',
    grishma: 'Summer',
    varsha: 'Monsoon',
    sharad: 'Autumn',
    hemanta: 'Early Winter',
    shishira: 'Late Winter',
  };

  const getChallengeingSeasonText = (): string => {
    if (!comparisonData) return '';
    const filtered = seasons.filter((s) => {
      const val0 = (comparisonData[0].seasonalSensitivity as any)[s];
      const val1 = (comparisonData[1].seasonalSensitivity as any)[s];
      const maxRisk = Math.max(val0, val1);
      return maxRisk > 60;
    });
    return filtered.map((s) => seasonNames[s]).join(', ') || 'None identified';
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <header className="bg-card border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-3xl font-bold text-foreground">Comparative Patient Insights</h1>
          <p className="text-muted-foreground">Compare two patients by prakriti and seasonal sensitivity</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Disclaimer */}
        <Card className="mb-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <p className="text-sm text-blue-800">
              ℹ️ This comparison is for preventive decision-support analysis only.
            </p>
          </CardContent>
        </Card>

        {/* Patient Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Select Patients to Compare</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0, 1].map((idx) => (
                <div key={idx}>
                  <label className="block text-sm font-semibold mb-2">
                    Patient {idx + 1}
                  </label>
                  <select
                    value={selectedPatients[idx] || ''}
                    onChange={(e) => {
                      const newSelected = [...selectedPatients] as [string | null, string | null];
                      newSelected[idx] = e.target.value || null;
                      setSelectedPatients(newSelected);
                    }}
                    className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">-- Select Patient --</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.patientName} ({p.doshaType})
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <Button onClick={handleCompare} disabled={isLoading} className="w-full">
              {isLoading ? 'Comparing...' : 'Compare Patients'}
            </Button>
          </CardContent>
        </Card>

        {/* Comparison Results */}
        {comparisonData && (
          <div className="space-y-6">
            {/* Side-by-Side Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {comparisonData.map((data, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <CardTitle>{data.patient.patientName}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Prakriti */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Primary Dosha</p>
                      <div className={`inline-block px-3 py-1 rounded-full font-semibold border ${getDoshaColor(data.prakriti)}`}>
                        {data.prakriti}
                      </div>
                    </div>

                    {/* Average Risk */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Average Seasonal Risk</p>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              data.avgRisk > 70
                                ? 'bg-red-500'
                                : data.avgRisk > 40
                                ? 'bg-amber-500'
                                : 'bg-green-500'
                            }`}
                            style={{ width: `${data.avgRisk}%` }}
                          />
                        </div>
                        <span className="font-bold">{Math.round(data.avgRisk)}</span>
                      </div>
                    </div>

                    {/* Stability Score */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Seasonal Stability</p>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${data.stabilityScore}%` }}
                          />
                        </div>
                        <span className="font-bold">{Math.round(data.stabilityScore)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {data.stabilityScore > 70
                          ? 'High stability'
                          : data.stabilityScore > 40
                          ? 'Moderate stability'
                          : 'Season-sensitive'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Seasonal Sensitivity Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Seasonal Sensitivity Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {seasons.map((season) => (
                    <div key={season}>
                      <p className="text-sm font-semibold mb-2">{seasonNames[season]}</p>
                      <div className="flex gap-4">
                        {comparisonData.map((data, idx) => {
                          const value = data.seasonalSensitivity[season as keyof typeof data.seasonalSensitivity];
                          return (
                            <div key={idx} className="flex-1">
                              <p className="text-xs text-muted-foreground mb-1">{data.patient.patientName}</p>
                              <div className="h-6 bg-gray-200 rounded overflow-hidden">
                                <div
                                  className={`h-full transition-all ${
                                    value > 70
                                      ? 'bg-red-500'
                                      : value > 40
                                      ? 'bg-amber-500'
                                      : 'bg-green-500'
                                  }`}
                                  style={{ width: `${value}%` }}
                                />
                              </div>
                              <p className="text-xs font-semibold mt-1">{Math.round(value)}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Insights */}
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle>Key Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {comparisonData[0].stabilityScore > comparisonData[1].stabilityScore ? (
                  <p className="text-sm">
                    <strong>{comparisonData[0].patient.patientName}</strong> is more stable across seasons,
                    while <strong>{comparisonData[1].patient.patientName}</strong> shows higher seasonal sensitivity.
                  </p>
                ) : (
                  <p className="text-sm">
                    <strong>{comparisonData[1].patient.patientName}</strong> is more stable across seasons,
                    while <strong>{comparisonData[0].patient.patientName}</strong> shows higher seasonal sensitivity.
                  </p>
                )}

                {comparisonData[0].prakriti === comparisonData[1].prakriti ? (
                  <p className="text-sm">
                    Both patients share the same primary dosha (<strong>{comparisonData[0].prakriti}</strong>),
                    suggesting similar constitutional vulnerabilities.
                  </p>
                ) : (
                  <p className="text-sm">
                    These patients have different constitutional types (<strong>{comparisonData[0].prakriti}</strong> vs{' '}
                    <strong>{comparisonData[1].prakriti}</strong>), resulting in different seasonal risk patterns.
                  </p>
                )}

                <p className="text-sm">
                  Most challenging seasons: {getChallengeingSeasonText()}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

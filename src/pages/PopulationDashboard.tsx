import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { LogOut, BarChart3 } from 'lucide-react';

interface PatientData {
  _id: string;
  patientName: string;
  doshaType: string;
  age: number;
}

interface SnapshotData {
  _id: string;
  patientId: string;
  doshaRisks: {
    vata: { score: number; level: string };
    pitta: { score: number; level: string };
    kapha: { score: number; level: string };
  };
  ritu: string;
  capturedAt: string;
}

interface PopulationStats {
  totalPatients: number;
  totalSnapshots: number;
  doshaDistribution: {
    Vata: number;
    Pitta: number;
    Kapha: number;
    Mixed: number;
  };
  riskDistribution: {
    low: number;
    medium: number;
    high: number;
  };
  averageAge: number;
  seasonalRisks: {
    vasanta: number;
    grishma: number;
    varsha: number;
    sharad: number;
    hemanta: number;
    shishira: number;
  };
  doshaAverageRisks: {
    vata: number;
    pitta: number;
    kapha: number;
  };
}

const seasonNames: Record<string, string> = {
  vasanta: 'Spring',
  grishma: 'Summer',
  varsha: 'Monsoon',
  sharad: 'Autumn',
  hemanta: 'Early Winter',
  shishira: 'Late Winter',
};

export default function PopulationDashboard() {
  const [stats, setStats] = useState<PopulationStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    if (!token || !userId) {
      navigate('/login');
      return;
    }
    fetchPopulationStats();
  }, [userId, token]);

  const fetchPopulationStats = async () => {
    try {
      // Fetch all patients
      const patientsRes = await fetch(`http://localhost:5000/api/patients?userId=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!patientsRes.ok) {
        throw new Error('Failed to fetch patients');
      }

      const patients: PatientData[] = await patientsRes.json();

      // Fetch all snapshots for each patient
      let allSnapshots: SnapshotData[] = [];
      for (const patient of patients) {
        try {
          const snapshotRes = await fetch(
            `http://localhost:5000/api/snapshots/patient/${patient._id}?userId=${userId}`
          );
          if (snapshotRes.ok) {
            const snapshots = await snapshotRes.json();
            allSnapshots = allSnapshots.concat(snapshots);
          }
        } catch (error) {
          console.error(`Error fetching snapshots for patient ${patient._id}:`, error);
        }
      }

      // Calculate statistics
      const doshaDistribution = {
        Vata: patients.filter((p) => p.doshaType === 'Vata').length,
        Pitta: patients.filter((p) => p.doshaType === 'Pitta').length,
        Kapha: patients.filter((p) => p.doshaType === 'Kapha').length,
        Mixed: patients.filter((p) => p.doshaType === 'Mixed').length,
      };

      let riskDistribution = { low: 0, medium: 0, high: 0 };
      let seasonalRisks = {
        vasanta: 0,
        grishma: 0,
        varsha: 0,
        sharad: 0,
        hemanta: 0,
        shishira: 0,
      };
      let doshaAverageRisks = { vata: 0, pitta: 0, kapha: 0 };
      let doshaCount = { vata: 0, pitta: 0, kapha: 0 };
      let seasonCount = {
        vasanta: 0,
        grishma: 0,
        varsha: 0,
        sharad: 0,
        hemanta: 0,
        shishira: 0,
      };

      allSnapshots.forEach((snapshot) => {
        const avgRisk =
          (snapshot.doshaRisks.vata.score +
            snapshot.doshaRisks.pitta.score +
            snapshot.doshaRisks.kapha.score) /
          3;

        // Risk distribution
        if (avgRisk > 70) {
          riskDistribution.high++;
        } else if (avgRisk > 40) {
          riskDistribution.medium++;
        } else {
          riskDistribution.low++;
        }

        // Seasonal risks
        if (seasonalRisks.hasOwnProperty(snapshot.ritu)) {
          seasonalRisks[snapshot.ritu as keyof typeof seasonalRisks] += avgRisk;
          seasonCount[snapshot.ritu as keyof typeof seasonCount]++;
        }

        // Dosha averages
        doshaAverageRisks.vata += snapshot.doshaRisks.vata.score;
        doshaAverageRisks.pitta += snapshot.doshaRisks.pitta.score;
        doshaAverageRisks.kapha += snapshot.doshaRisks.kapha.score;
        doshaCount.vata++;
        doshaCount.pitta++;
        doshaCount.kapha++;
      });

      // Average the seasonal risks
      Object.keys(seasonalRisks).forEach((key) => {
        const count = seasonCount[key as keyof typeof seasonCount];
        if (count > 0) {
          seasonalRisks[key as keyof typeof seasonalRisks] /= count;
        }
      });

      // Average the dosha risks
      Object.keys(doshaAverageRisks).forEach((key) => {
        if (doshaCount[key as keyof typeof doshaCount] > 0) {
          doshaAverageRisks[key as keyof typeof doshaAverageRisks] /=
            doshaCount[key as keyof typeof doshaCount];
        }
      });

      const averageAge =
        patients.length > 0 ? patients.reduce((sum, p) => sum + p.age, 0) / patients.length : 0;

      setStats({
        totalPatients: patients.length,
        totalSnapshots: allSnapshots.length,
        doshaDistribution,
        riskDistribution,
        averageAge,
        seasonalRisks,
        doshaAverageRisks,
      });
    } catch (error) {
      console.error('Error fetching population stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Loading population data...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 flex items-center justify-center">
        <p className="text-lg text-destructive">Failed to load population statistics</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
              <BarChart3 />
              Population Dashboard
            </h1>
            <p className="text-muted-foreground">Aggregate health insights across your patient base</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => navigate('/population-insights')}
              variant="default"
              className="flex items-center gap-2"
            >
              View Seasonal Health Trends
            </Button>
            <Button
              onClick={() => navigate('/patient-tracking')}
              variant="outline"
              className="flex items-center gap-2"
            >
              Back to Patients
            </Button>
            <Button
              onClick={handleLogout}
              variant="destructive"
              className="flex items-center gap-2"
            >
              <LogOut size={18} />
              Logout
            </Button>
          </div>
        </div>

        {/* Disclaimer */}
        <Card className="mb-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <p className="text-sm text-blue-800">
              ℹ️ This is anonymized, aggregated data for population health insights only. Individual patient data is protected.
            </p>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-2">Total Patients</p>
              <p className="text-3xl font-bold text-primary">{stats.totalPatients}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-2">Total Risk Assessments</p>
              <p className="text-3xl font-bold text-primary">{stats.totalSnapshots}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-2">Average Age</p>
              <p className="text-3xl font-bold text-primary">{Math.round(stats.averageAge)} years</p>
            </CardContent>
          </Card>
        </div>

        {/* Dosha Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Patient Dosha Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(stats.doshaDistribution).map(([dosha, count]) => (
                  <div key={dosha}>
                    <div className="flex justify-between mb-1">
                      <p className="text-sm font-semibold">{dosha}</p>
                      <p className="text-sm font-bold">
                        {count} ({((count / stats.totalPatients) * 100).toFixed(1)}%)
                      </p>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          dosha === 'Vata'
                            ? 'bg-blue-500'
                            : dosha === 'Pitta'
                            ? 'bg-orange-500'
                            : dosha === 'Kapha'
                            ? 'bg-green-500'
                            : 'bg-purple-500'
                        }`}
                        style={{ width: `${(count / stats.totalPatients) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Risk Level Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Risk Level Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(stats.riskDistribution).map(([level, count]) => (
                  <div key={level}>
                    <div className="flex justify-between mb-1">
                      <p className="text-sm font-semibold capitalize">{level}</p>
                      <p className="text-sm font-bold">
                        {count} ({((count / stats.totalSnapshots) * 100).toFixed(1)}%)
                      </p>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          level === 'high'
                            ? 'bg-red-500'
                            : level === 'medium'
                            ? 'bg-amber-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${(count / stats.totalSnapshots) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Average Dosha Risks */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Average Dosha Risk Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(stats.doshaAverageRisks).map(([dosha, avgRisk]) => (
                <div key={dosha}>
                  <p className="text-sm font-semibold capitalize mb-2">{dosha}</p>
                  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        dosha === 'vata'
                          ? 'bg-blue-500'
                          : dosha === 'pitta'
                          ? 'bg-orange-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(avgRisk, 100)}%` }}
                    />
                  </div>
                  <p className="text-sm font-bold mt-2">{Math.round(avgRisk)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Seasonal Risk Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Seasonal Risk Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.seasonalRisks).map(([season, avgRisk]) => (
                <div key={season}>
                  <div className="flex justify-between mb-1">
                    <p className="text-sm font-semibold">{seasonNames[season]}</p>
                    <p className="text-sm font-bold">{Math.round(avgRisk)}</p>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        avgRisk > 70
                          ? 'bg-red-500'
                          : avgRisk > 40
                          ? 'bg-amber-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(avgRisk, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Insights */}
        <Card className="mt-6 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle>Population Health Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <strong>Dosha Composition:</strong> Your patient base is predominantly{' '}
              {Object.entries(stats.doshaDistribution)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 2)
                .map(([dosha]) => dosha)
                .join(' and ')}{' '}
              constitutions.
            </p>

            <p>
              <strong>Risk Profile:</strong>{' '}
              {((stats.riskDistribution.high / stats.totalSnapshots) * 100).toFixed(1)}% of assessments show high
              seasonal risk, indicating need for enhanced preventive guidance.
            </p>

            <p>
              <strong>Most Challenging Season:</strong>{' '}
              {
                Object.entries(stats.seasonalRisks).sort(([, a], [, b]) => b - a)[0][0] &&
                seasonNames[Object.entries(stats.seasonalRisks).sort(([, a], [, b]) => b - a)[0][0]]
              }{' '}
              shows highest average risk across patient population.
            </p>

            <p>
              <strong>Age Profile:</strong> Your patient base averages{' '}
              {Math.round(stats.averageAge)} years old.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

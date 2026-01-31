import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChartContainer } from "@/components/ui/chart";
import { getCurrentRitu, RITU_DATA } from "@/lib/ayurveda-engine";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
  Tooltip,
} from "recharts";
import { ArrowLeft, TrendingUp, Wind, Flame, Droplets, Shield } from "lucide-react";

// Simulated aggregated population data (no individual identifiers).
// For hackathon demo; replace with real aggregated API when available.
const DEMO_DOSHA_DISTRIBUTION = [
  { name: "Vata", value: 32, color: "hsl(220 70% 50%)" },
  { name: "Pitta", value: 38, color: "hsl(25 95% 53%)" },
  { name: "Kapha", value: 30, color: "hsl(145 55% 42%)" },
];

const DEMO_RISK_DISTRIBUTION = [
  { level: "Low", percent: 53, count: "53%", fill: "hsl(145 60% 45%)" },
  { level: "Medium", percent: 32, count: "32%", fill: "hsl(45 93% 47%)" },
  { level: "High", percent: 15, count: "15%", fill: "hsl(0 72% 51%)" },
];

// Dominant dosha risk is derived from current Ritu (e.g. Sharad = Pitta)
function getDominantRiskLabel(aggravatedDosha: string): string {
  const name = aggravatedDosha.charAt(0).toUpperCase() + aggravatedDosha.slice(1);
  return `${name}-dominant risk`;
}

// Seasonal comparison: Dosha distribution across Ritus (simulated)
const DEMO_SEASONAL_DOSHA = [
  { season: "Vasanta", vata: 28, pitta: 40, kapha: 32 },
  { season: "Grishma", vata: 35, pitta: 38, kapha: 27 },
  { season: "Varsha", vata: 38, pitta: 32, kapha: 30 },
  { season: "Sharad", vata: 30, pitta: 42, kapha: 28 },
  { season: "Hemanta", vata: 34, pitta: 30, kapha: 36 },
  { season: "Shishira", vata: 32, pitta: 28, kapha: 40 },
];

const chartConfigDosha = {
  vata: { label: "Vata", color: "hsl(220 70% 50%)" },
  pitta: { label: "Pitta", color: "hsl(25 95% 53%)" },
  kapha: { label: "Kapha", color: "hsl(145 55% 42%)" },
};

const chartConfigRisk = {
  low: { label: "Low", color: "hsl(145 60% 45%)" },
  medium: { label: "Medium", color: "hsl(45 93% 47%)" },
  high: { label: "High", color: "hsl(0 72% 51%)" },
};

export default function PopulationInsights() {
  const navigate = useNavigate();
  const currentRitu = getCurrentRitu();
  const currentRituInfo = RITU_DATA[currentRitu];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
              onClick={() => navigate('/landing')}
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
              Seasonal Health Trends
            </h1>
            <p className="text-muted-foreground mt-1">
              Population-level, anonymized insights · {currentRituInfo.displayName}
            </p>
          </div>
        </div>

        {/* Privacy disclaimer (MANDATORY) */}
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <CardContent className="pt-4 pb-4 flex items-start gap-3">
            <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">
                This page shows anonymized, aggregated seasonal health trends.
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                No individual user data is displayed or identifiable.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Demo data label */}
        <p className="text-xs text-muted-foreground mb-4 px-1">
          Demo Data – Population Simulation
        </p>

        {/* 1. Dosha Distribution (Current Season) */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="section-title flex items-center gap-2">
              <Wind className="w-5 h-5 text-vata" />
              <Flame className="w-5 h-5 text-pitta" />
              <Droplets className="w-5 h-5 text-kapha" />
              Dosha Distribution
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              % of users with dominant Vata, Pitta, or Kapha (current season)
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-[280px] w-full">
                <ChartContainer config={chartConfigDosha} className="h-full w-full [&>div]:!aspect-auto">
                  <PieChart>
                    <Pie
                      data={DEMO_DOSHA_DISTRIBUTION}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, value }) => `${name} ${value}%`}
                    >
                      {DEMO_DOSHA_DISTRIBUTION.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`${value}%`, "Share"]} />
                    <Legend />
                  </PieChart>
                </ChartContainer>
              </div>
              <div className="flex flex-col justify-center gap-3">
                {DEMO_DOSHA_DISTRIBUTION.map((d) => (
                  <div key={d.name} className="flex items-center justify-between gap-4">
                    <span className="font-medium text-foreground">{d.name}</span>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-12 rounded-full"
                        style={{ backgroundColor: d.color }}
                      />
                      <span className="text-lg font-bold tabular-nums">{d.value}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 2. Top Seasonal Risk Trends */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="section-title flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Seasonal Risk Trends
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Most common Dosha risk this season · Risk level distribution
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-lg bg-muted/50 border border-border">
              <p className="text-sm text-muted-foreground mb-1">Dominant risk this season</p>
              <p className="text-xl font-semibold text-foreground">{getDominantRiskLabel(currentRituInfo.aggravatedDosha)}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {currentRituInfo.displayName}: {currentRituInfo.aggravatedDosha}-aggravating period
              </p>
            </div>
            <div className="h-[240px] w-full">
              <ChartContainer config={chartConfigRisk} className="h-full w-full [&>div]:!aspect-auto">
                <BarChart
                  data={DEMO_RISK_DISTRIBUTION}
                  layout="vertical"
                  margin={{ left: 20, right: 20 }}
                >
                  <XAxis type="number" domain={[0, 100]} unit="%" />
                  <YAxis type="category" dataKey="level" width={70} />
                  <Tooltip formatter={(value: number) => [`${value}%`, "Users"]} />
                  <Bar dataKey="percent" name="% of users" radius={[0, 4, 4, 0]}>
                    {DEMO_RISK_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              {DEMO_RISK_DISTRIBUTION.map((r) => (
                <div key={r.level} className="p-3 rounded-lg border bg-card">
                  <p className="text-2xl font-bold" style={{ color: r.fill }}>
                    {r.percent}%
                  </p>
                  <p className="text-sm text-muted-foreground capitalize">{r.level} risk</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 3. Seasonal Comparison - Aggregated trends */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="section-title">Aggregated Seasonal Trends (Anonymized)</CardTitle>
            <p className="text-sm text-muted-foreground">
              How Dosha distribution changes across seasons (simulated population)
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-[320px] w-full">
              <ChartContainer
                config={{
                  vata: { label: "Vata", color: "hsl(220 70% 50%)" },
                  pitta: { label: "Pitta", color: "hsl(25 95% 53%)" },
                  kapha: { label: "Kapha", color: "hsl(145 55% 42%)" },
                }}
                className="h-full w-full [&>div]:!aspect-auto"
              >
                <BarChart
                  data={DEMO_SEASONAL_DOSHA}
                  margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
                >
                  <XAxis dataKey="season" tick={{ fontSize: 11 }} />
                  <YAxis unit="%" domain={[0, 100]} />
                  <Tooltip formatter={(value: number) => [`${value}%`, ""]} />
                  <Legend />
                  <Bar dataKey="vata" name="Vata" stackId="a" fill="hsl(220 70% 50%)" />
                  <Bar dataKey="pitta" name="Pitta" stackId="a" fill="hsl(25 95% 53%)" />
                  <Bar dataKey="kapha" name="Kapha" stackId="a" fill="hsl(145 55% 42%)" />
                </BarChart>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        {/* Footer note */}
        <p className="text-xs text-muted-foreground text-center pb-6">
          For research and policy-oriented insight only. Not for individual diagnosis or treatment.
        </p>
      </div>
    </div>
  );
}

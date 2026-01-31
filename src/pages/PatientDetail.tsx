import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, BarChart3, FileText, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

interface PatientSnapshot {
  _id: string;
  ritu: string;
  rituDisplayName: string;
  doshaRisks: {
    vata: { score: number; level: 'low' | 'medium' | 'high' };
    pitta: { score: number; level: 'low' | 'medium' | 'high' };
    kapha: { score: number; level: 'low' | 'medium' | 'high' };
  };
  dominantRisks: Array<{
    dosha: string;
    level: string;
    score: number;
    explanation: string;
  }>;
  reasoning: Array<{
    ruleId: string;
    ruleName: string;
    description: string;
    weight: number;
    fired: boolean;
  }>;
  warningFlags: Array<{
    flag: string;
    severity: 'info' | 'notice' | 'caution';
    message: string;
  }>;
  seasonCriticalPoints: string[];
  confidence: number;
  capturedAt: string;
}

interface PractitionerNote {
  _id: string;
  content: string;
  noteType: string;
  createdAt: string;
  isPinned: boolean;
  tags: string[];
}

export default function PatientDetailPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [patient, setPatient] = useState(null);
  const [latestSnapshot, setLatestSnapshot] = useState<PatientSnapshot | null>(null);
  const [history, setHistory] = useState<PatientSnapshot[]>([]);
  const [notes, setNotes] = useState<PractitionerNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [isLoadingSnapshot, setIsLoadingSnapshot] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'notes' | 'reasoning'>('overview');

  const userId = localStorage.getItem('userId');

  // Fetch patient details and latest snapshot
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingSnapshot(true);

        // Fetch patient
        const patientRes = await fetch(
          `http://localhost:5000/api/patients/${patientId}?userId=${userId}`,
          {
            headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
          }
        );
        if (patientRes.ok) {
          const patientData = await patientRes.json();
          setPatient(patientData);
        }

        // Fetch latest snapshot
        const snapshotRes = await fetch(
          `http://localhost:5000/api/snapshots/latest/${patientId}?userId=${userId}`
        );
        if (snapshotRes.ok) {
          const snapshotData = await snapshotRes.json();
          setLatestSnapshot(snapshotData);
        }

        // Fetch snapshot history
        const historyRes = await fetch(
          `http://localhost:5000/api/snapshots/patient/${patientId}?userId=${userId}`
        );
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setHistory(historyData);
        }

        // Fetch notes
        const notesRes = await fetch(
          `http://localhost:5000/api/notes/patient/${patientId}?userId=${userId}`
        );
        if (notesRes.ok) {
          const notesData = await notesRes.json();
          setNotes(notesData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load patient details',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingSnapshot(false);
      }
    };

    if (patientId && userId) {
      fetchData();
    }
  }, [patientId, userId, toast]);

  const handleAddNote = async () => {
    if (!newNote.trim()) {
      toast({
        title: 'Error',
        description: 'Note cannot be empty',
        variant: 'destructive',
      });
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/notes/patient/${patientId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
          },
          body: JSON.stringify({
            userId,
            content: newNote,
            noteType: 'general',
            tags: [],
          }),
        }
      );

      if (res.ok) {
        const newNoteData = await res.json();
        setNotes([newNoteData.note, ...notes]);
        setNewNote('');
        toast({
          title: 'Success',
          description: 'Note added successfully',
        });
      }
    } catch (error) {
      console.error('Error adding note:', error);
      toast({
        title: 'Error',
        description: 'Failed to add note',
        variant: 'destructive',
      });
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'medium':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (isLoadingSnapshot) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-foreground">{patient?.patientName}</h1>
          <p className="text-muted-foreground">
            Age: {patient?.age} | Dosha: <span className="capitalize font-semibold">{patient?.doshaType}</span>
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Disclaimer */}
        <Card className="mb-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <p className="text-sm text-blue-800 flex gap-2">
              <span className="flex-shrink-0 mt-0.5">ℹ️</span>
              This analysis is for preventive decision-support only. It is not a medical diagnosis or treatment recommendation.
            </p>
          </CardContent>
        </Card>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 border-b overflow-x-auto">
          {(['overview', 'history', 'reasoning', 'notes'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium border-b-2 transition-colors capitalize ${
                activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && latestSnapshot && (
          <div className="space-y-6">
            {/* Current Ritu & Confidence */}
            <Card>
              <CardHeader>
                <CardTitle>Current Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Season</p>
                    <p className="text-2xl font-bold text-primary">{latestSnapshot.rituDisplayName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Confidence Level</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${latestSnapshot.confidence}%` }}
                        />
                      </div>
                      <span className="font-bold text-primary">{latestSnapshot.confidence}%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dosha Risk Scores */}
            <Card>
              <CardHeader>
                <CardTitle>Dosha Risk Assessment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(latestSnapshot.doshaRisks).map(([dosha, risk]) => (
                  <div key={dosha} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="capitalize font-semibold">{dosha}</span>
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${getRiskColor(risk.level)}`}>
                        {risk.level.toUpperCase()} ({risk.score})
                      </span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          risk.level === 'high'
                            ? 'bg-red-500'
                            : risk.level === 'medium'
                            ? 'bg-amber-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${risk.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Warning Flags */}
            {latestSnapshot.warningFlags && latestSnapshot.warningFlags.length > 0 && (
              <Card className="border-amber-200 bg-amber-50">
                <CardHeader>
                  <CardTitle className="flex gap-2 items-center text-amber-900">
                    <AlertCircle className="w-5 h-5" />
                    Preventive Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {latestSnapshot.warningFlags.map((flag, idx) => (
                    <div key={idx} className="text-sm text-amber-900">
                      <p className="font-semibold">{flag.message}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Season-Critical Points */}
            {latestSnapshot.seasonCriticalPoints && latestSnapshot.seasonCriticalPoints.length > 0 && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex gap-2 items-center">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Season-Critical Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {latestSnapshot.seasonCriticalPoints.map((point, idx) => (
                      <li key={idx} className="flex gap-2 text-sm">
                        <span className="text-primary font-bold">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Dominant Risks Explanation */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {latestSnapshot.dominantRisks.map((risk, idx) => (
                  <div key={idx} className={`p-4 rounded-lg border ${getRiskColor(risk.level)}`}>
                    <p className="font-semibold capitalize mb-2">{risk.dosha} - {risk.level}</p>
                    <p className="text-sm">{risk.explanation}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {history.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No historical data available
                </CardContent>
              </Card>
            ) : (
              history.map((snap) => (
                <Card key={snap._id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{snap.rituDisplayName}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {new Date(snap.capturedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-sm font-semibold px-2 py-1 rounded bg-primary/10 text-primary">
                        Confidence: {snap.confidence}%
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      {Object.entries(snap.doshaRisks).map(([dosha, risk]) => (
                        <div key={dosha} className="text-center p-3 rounded-lg bg-gray-50">
                          <p className="capitalize text-sm font-semibold mb-1">{dosha}</p>
                          <p className={`text-2xl font-bold ${
                            risk.level === 'high' ? 'text-red-600' :
                            risk.level === 'medium' ? 'text-amber-600' :
                            'text-green-600'
                          }`}>
                            {risk.score}
                          </p>
                          <p className="text-xs text-muted-foreground capitalize">{risk.level}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* REASONING TAB */}
        {activeTab === 'reasoning' && latestSnapshot && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Clinical Reasoning Path</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  These rules determined the patient's risk assessment:
                </p>
                <div className="space-y-3">
                  {latestSnapshot.reasoning
                    .filter((r) => r.fired)
                    .map((rule, idx) => (
                      <div key={idx} className="p-3 border rounded-lg bg-blue-50 border-blue-200">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-semibold text-blue-900">{rule.ruleName}</p>
                          <span className="text-xs font-mono bg-blue-100 text-blue-900 px-2 py-1 rounded">
                            Weight: {(rule.weight * 100).toFixed(0)}%
                          </span>
                        </div>
                        <p className="text-sm text-blue-800">{rule.description}</p>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* NOTES TAB */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            {/* Add Note */}
            <Card>
              <CardHeader>
                <CardTitle>Add Practitioner Note</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Enter your clinical observation..."
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-24"
                  />
                  <Button onClick={handleAddNote} className="w-full">
                    Add Note
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Notes List */}
            <div className="space-y-3">
              {notes.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground">
                    No notes yet
                  </CardContent>
                </Card>
              ) : (
                notes.map((note) => (
                  <Card key={note._id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-muted-foreground flex gap-1 items-center">
                          <Clock className="w-4 h-4" />
                          {new Date(note.createdAt).toLocaleDateString()} {new Date(note.createdAt).toLocaleTimeString()}
                        </span>
                        {note.isPinned && <span className="text-xs font-semibold text-amber-600">📌 Pinned</span>}
                      </div>
                      <p className="text-sm">{note.content}</p>
                      {note.tags && note.tags.length > 0 && (
                        <div className="mt-2 flex gap-1 flex-wrap">
                          {note.tags.map((tag) => (
                            <span key={tag} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

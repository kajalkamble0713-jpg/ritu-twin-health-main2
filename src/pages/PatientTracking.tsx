import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { LogOut, Plus, Eye } from "lucide-react";

interface PatientData {
  _id: string;
  patientName: string;
  age: number;
  symptoms: string;
  doshaType: string;
  createdAt: string;
}

export default function PatientTracking() {
  const [patients, setPatients] = useState<PatientData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    patientName: "",
    age: "",
    symptoms: "",
    doshaType: "",
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    if (!token || !userId) {
      navigate("/login");
      return;
    }
    fetchPatients();
  }, [token, userId, navigate]);

  const fetchPatients = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/patients?userId=${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPatients(data);
      } else if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        navigate("/login");
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
      toast({
        title: "Error",
        description: "Failed to fetch patient data",
        variant: "destructive",
      });
    }
  };

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.patientName ||
      !formData.age ||
      !formData.symptoms ||
      !formData.doshaType
    ) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/patients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          age: parseInt(formData.age),
          userId,
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Patient added successfully!",
        });
        setFormData({
          patientName: "",
          age: "",
          symptoms: "",
          doshaType: "",
        });
        setShowForm(false);
        fetchPatients();
      } else {
        toast({
          title: "Error",
          description: "Failed to add patient",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error adding patient:", error);
      toast({
        title: "Error",
        description: "Failed to connect to server",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">Patient Tracking</h1>
            <p className="text-muted-foreground">Manage and analyze patient health data</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => navigate("/dashboard")}
              variant="outline"
              className="flex items-center gap-2"
            >
              Population Dashboard
            </Button>
            <Button
              onClick={() => navigate("/compare")}
              variant="outline"
              className="flex items-center gap-2"
            >
              Compare Patients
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

        {/* Add Patient Button */}
        <div className="mb-6">
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary hover:bg-primary/90 flex items-center gap-2"
          >
            <Plus size={18} />
            Add New Patient
          </Button>
        </div>

        {/* Add Patient Form */}
        {showForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Add Patient Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddPatient} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Patient Name
                    </label>
                    <Input
                      type="text"
                      placeholder="Enter patient name"
                      value={formData.patientName}
                      onChange={(e) =>
                        setFormData({ ...formData, patientName: e.target.value })
                      }
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Age</label>
                    <Input
                      type="number"
                      placeholder="Enter age"
                      value={formData.age}
                      onChange={(e) =>
                        setFormData({ ...formData, age: e.target.value })
                      }
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Dosha Type
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={formData.doshaType}
                      onChange={(e) =>
                        setFormData({ ...formData, doshaType: e.target.value })
                      }
                      disabled={isLoading}
                    >
                      <option value="">Select Dosha Type</option>
                      <option value="Vata">Vata</option>
                      <option value="Pitta">Pitta</option>
                      <option value="Kapha">Kapha</option>
                      <option value="Mixed">Mixed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Symptoms
                    </label>
                    <Input
                      type="text"
                      placeholder="Enter symptoms (comma separated)"
                      value={formData.symptoms}
                      onChange={(e) =>
                        setFormData({ ...formData, symptoms: e.target.value })
                      }
                      disabled={isLoading}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    className="bg-primary hover:bg-primary/90"
                    disabled={isLoading}
                  >
                    {isLoading ? "Adding..." : "Add Patient"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Patients Table */}
        <Card>
          <CardHeader>
            <CardTitle>Patient Records</CardTitle>
          </CardHeader>
          <CardContent>
            {patients.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No patients added yet. Click "Add New Patient" to get started.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient Name</TableHead>
                      <TableHead>Age</TableHead>
                      <TableHead>Dosha Type</TableHead>
                      <TableHead>Symptoms</TableHead>
                      <TableHead>Date Added</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patients.map((patient) => (
                      <TableRow key={patient._id}>
                        <TableCell className="font-medium">
                          {patient.patientName}
                        </TableCell>
                        <TableCell>{patient.age}</TableCell>
                        <TableCell>
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded">
                            {patient.doshaType}
                          </span>
                        </TableCell>
                        <TableCell>{patient.symptoms}</TableCell>
                        <TableCell>
                          {new Date(patient.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/patient/${patient._id}`)}
                            className="gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            onClick={() => navigate("/assess")}
            variant="outline"
            className="h-12"
          >
            Back to Assessment
          </Button>
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            className="h-12"
          >
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}

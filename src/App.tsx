import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Landing from "./pages/Landing";
import Assessment from "./pages/Assessment";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PatientTracking from "./pages/PatientTracking";
import PatientDetail from "./pages/PatientDetail";
import ComparativeInsights from "./pages/ComparativeInsights";
import PopulationDashboard from "./pages/PopulationDashboard";
import PopulationInsights from "./pages/PopulationInsights";
import HealthGuidance from "./pages/HealthGuidance";
import TwinDashboardPage from "./pages/TwinDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Protected Routes */}
            <Route path="/landing" element={<ProtectedRoute element={<Landing />} />} />
            <Route path="/assess" element={<ProtectedRoute element={<Assessment />} />} />
            <Route path="/twin-dashboard" element={<ProtectedRoute element={<TwinDashboardPage />} />} />
            <Route path="/patient-tracking" element={<ProtectedRoute element={<PatientTracking />} />} />
            <Route path="/patient/:patientId" element={<ProtectedRoute element={<PatientDetail />} />} />
            <Route path="/compare" element={<ProtectedRoute element={<ComparativeInsights />} />} />
            <Route path="/dashboard" element={<ProtectedRoute element={<PopulationDashboard />} />} />
            <Route path="/population-insights" element={<ProtectedRoute element={<PopulationInsights />} />} />
            <Route path="/health-guidance" element={<ProtectedRoute element={<HealthGuidance />} />} />
            
            {/* Catch-all Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

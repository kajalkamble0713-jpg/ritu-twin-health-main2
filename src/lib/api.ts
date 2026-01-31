export const API_BASE_URL = "http://localhost:5000/api";

export const apiCall = async (
  endpoint: string,
  options: RequestInit = {}
) => {
  const token = localStorage.getItem("token");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
};

export const fetchPatients = async (userId: string) => {
  const response = await apiCall(`/patients?userId=${userId}`);
  return response.json();
};

export const addPatient = async (patientData: any) => {
  const response = await apiCall("/patients", {
    method: "POST",
    body: JSON.stringify(patientData),
  });
  return response.json();
};

// Assessment API endpoints
export const submitAssessment = async (userId: string, answers: Record<string, number>, questionsData: any) => {
  const response = await apiCall(`/assessment/${userId}`, {
    method: "POST",
    body: JSON.stringify({ answers, questionsData }),
  });
  return response.json();
};

export const getLatestAssessment = async (userId: string) => {
  const response = await apiCall(`/assessment/${userId}/latest`);
  if (!response.ok) {
    throw new Error("Assessment not found");
  }
  return response.json();
};

export const getAllAssessments = async (userId: string) => {
  const response = await apiCall(`/assessment/${userId}/all`);
  return response.json();
};

export const deleteAssessment = async (assessmentId: string) => {
  const response = await apiCall(`/assessment/${assessmentId}`, {
    method: "DELETE",
  });
  return response.json();
};

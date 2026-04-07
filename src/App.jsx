import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RegisterPatient from './pages/RegisterPatient';
import MedicalHistory from './pages/MedicalHistory';
import ScheduleAppointment from './pages/ScheduleAppointment';
import UpdatePatient from './pages/UpdatePatient';
import Reports from './pages/Reports';
import LabResults from './pages/LabResults';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/register-patient" element={<RegisterPatient />} />
          <Route
            path="/medical-history"
            element={
              <PrivateRoute>
                <MedicalHistory />
              </PrivateRoute>
            }
          />
          <Route
            path="/schedule-appointment"
            element={
              <PrivateRoute>
                <ScheduleAppointment />
              </PrivateRoute>
            }
          />
          <Route
            path="/update-patient"
            element={
              <PrivateRoute>
                <UpdatePatient />
              </PrivateRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <PrivateRoute>
                <Reports />
              </PrivateRoute>
            }
          />
          <Route
            path="/lab-results"
            element={
              <PrivateRoute>
                <LabResults />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Login />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;

import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

import LandingPage from '../pages/public/LandingPage';
import AboutPage from '../pages/public/AboutPage';
import ReportAccidentPage from '../pages/public/ReportAccidentPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import MyReportsPage from '../pages/public/MyReportsPage';
import ReportDetailsPage from '../pages/public/ReportDetailsPage';

import AmbulanceDashboard from '../pages/ambulance/AmbulanceDashboard';
import IncomingRequestsPage from '../pages/ambulance/IncomingRequestsPage';
import AssignedEmergenciesPage from '../pages/ambulance/AssignedEmergenciesPage';
import LiveTrackingPage from '../pages/ambulance/LiveTrackingPage';
import AmbulanceProfilePage from '../pages/ambulance/AmbulanceProfilePage';

import HospitalDashboard from '../pages/hospital/HospitalDashboard';
import IncomingPatientsPage from '../pages/hospital/IncomingPatientsPage';
import BedAvailabilityPage from '../pages/hospital/BedAvailabilityPage';
import EmergencyReadinessPage from '../pages/hospital/EmergencyReadinessPage';

import AdminDashboard from '../pages/admin/AdminDashboard';
import AccidentManagementPage from '../pages/admin/AccidentManagementPage';
import AmbulanceManagementPage from '../pages/admin/AmbulanceManagementPage';
import HospitalManagementPage from '../pages/admin/HospitalManagementPage';
import AssignmentManagementPage from '../pages/admin/AssignmentManagementPage';
import LiveEmergencyMapPage from '../pages/admin/LiveEmergencyMapPage';
import HotspotAnalyticsPage from '../pages/admin/HotspotAnalyticsPage';
import ReportsPage from '../pages/admin/ReportsPage';
import UserManagementPage from '../pages/admin/UserManagementPage';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/report-accident" element={<ReportAccidentPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Public User Routes */}
      <Route
        path="/public/reports"
        element={
          <ProtectedRoute allowedRoles={['PUBLIC']}>
            <MyReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/public/reports/:id"
        element={
          <ProtectedRoute allowedRoles={['PUBLIC']}>
            <ReportDetailsPage />
          </ProtectedRoute>
        }
      />

      {/* Ambulance Operator Routes */}
      <Route
        path="/ambulance/dashboard"
        element={
          <ProtectedRoute allowedRoles={['AMBULANCE_OPERATOR']}>
            <AmbulanceDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ambulance/requests"
        element={
          <ProtectedRoute allowedRoles={['AMBULANCE_OPERATOR']}>
            <IncomingRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ambulance/assigned"
        element={
          <ProtectedRoute allowedRoles={['AMBULANCE_OPERATOR']}>
            <AssignedEmergenciesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ambulance/tracking"
        element={
          <ProtectedRoute allowedRoles={['AMBULANCE_OPERATOR']}>
            <LiveTrackingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ambulance/profile"
        element={
          <ProtectedRoute allowedRoles={['AMBULANCE_OPERATOR']}>
            <AmbulanceProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Hospital Admin Routes */}
      <Route
        path="/hospital/dashboard"
        element={
          <ProtectedRoute allowedRoles={['HOSPITAL_ADMIN']}>
            <HospitalDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hospital/incoming"
        element={
          <ProtectedRoute allowedRoles={['HOSPITAL_ADMIN']}>
            <IncomingPatientsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hospital/beds"
        element={
          <ProtectedRoute allowedRoles={['HOSPITAL_ADMIN']}>
            <BedAvailabilityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hospital/readiness"
        element={
          <ProtectedRoute allowedRoles={['HOSPITAL_ADMIN']}>
            <EmergencyReadinessPage />
          </ProtectedRoute>
        }
      />

      {/* Super Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/accidents"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <AccidentManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/ambulances"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <AmbulanceManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/hospitals"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <HospitalManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/assignments"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <AssignmentManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/live-map"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <LiveEmergencyMapPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/hotspots"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <HotspotAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <UserManagementPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;

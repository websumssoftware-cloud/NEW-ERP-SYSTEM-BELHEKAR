import { apiFetch } from './api';
import React, { useState, useEffect } from 'react';
import Sidebar, { ROLE_PERMISSIONS } from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './components/Dashboard';
import StudentManagement from './components/StudentManagement';
import FacultyHRManagement from './components/FacultyHRManagement';
import AttendanceModule from './components/AttendanceModule';
import DocumentGenerationEngine from './components/DocumentGenerationEngine';
import AcademicsExamModule from './components/AcademicsExamModule';
import CareerAlumniModule from './components/CareerAlumniModule';
import FinanceAccountingModule from './components/FinanceAccountingModule';
import StoreInventoryModule from './components/StoreInventoryModule';
import LibraryManagementModule from './components/LibraryManagementModule';
import AccreditationComplianceModule from './components/AccreditationComplianceModule';
import FacultyPersonalProfile from './components/FacultyPersonalProfile';
import LoginPage from './components/LoginPage';


export default function App() {
  const [institutions, setInstitutions] = useState([]);
  const [institutionsLoading, setInstitutionsLoading] = useState(true);
  const [institutionsError, setInstitutionsError] = useState('');
  const [institutionsRetry, setInstitutionsRetry] = useState(0);
  const [selectedInstitution, setSelectedInstitution] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [selectedStudentForDoc, setSelectedStudentForDoc] = useState(null);
  const [isSyncingBiometrics, setIsSyncingBiometrics] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const addNotification = ({ type, title, message }) => {
    setNotifications(current => [{
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type,
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false
    }, ...current].slice(0, 25));
  };

  const markNotificationsRead = () => {
    setNotifications(current => current.map(notification => ({ ...notification, read: true })));
  };

  const retryInstitutions = () => {
    setInstitutionsLoading(true);
    setInstitutionsError('');
    setInstitutionsRetry(retry => retry + 1);
  };

  // 1. Fetch Institutions on load
  useEffect(() => {
    let isMounted = true;

    apiFetch('/api/institutions')
      .then(res => {
        if (!res.ok) {
          throw new Error(`Institutions request failed (${res.status}).`);
        }
        return res.json();
      })
      .then(data => {
        if (!Array.isArray(data)) {
          throw new Error('The server returned an invalid institutions list.');
        }
        if (isMounted) {
          setInstitutions(data);
          if (data.length > 0) {
            setSelectedInstitution(current => current || data[0]);
          }
          if (data.length === 0) {
            setInstitutionsError('No colleges or schools are currently available.');
          }
        }
      })
      .catch(err => {
        console.error('Failed to load institutions:', err);
        if (isMounted) {
          setInstitutionsError('Could not load the college list. Check your connection and try again.');
        }
      })
      .finally(() => {
        if (isMounted) setInstitutionsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [institutionsRetry]);

  // 2. Fetch Dashboard Stats whenever selectedInstitution changes
  const fetchDashboardStats = () => {
    if (!selectedInstitution) return;
    apiFetch(`/api/dashboard/stats?institution_id=${selectedInstitution.id}`)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error('Failed to load dashboard stats:', err));
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardStats();
    }
  }, [selectedInstitution, isAuthenticated]);

  // 3. Ensure activeTab is permitted for currentUser role
  useEffect(() => {
    if (currentUser?.role) {
      const allowed = ROLE_PERMISSIONS[currentUser.role] || ROLE_PERMISSIONS.Admin;
      if (!allowed.includes(activeTab)) {
        setActiveTab('dashboard');
      }
    }
  }, [currentUser]);

  // 4. Handle Login Success
  const handleLoginSuccess = ({ user, institution }) => {
    setCurrentUser(user);
    if (institution) {
      setSelectedInstitution(institution);
    }
    setIsAuthenticated(true);
    setActiveTab('dashboard');
  };

  // 5. Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setNotifications([]);
  };

  // 6. Biometric Hardware Synchronization
  const handleSyncBiometrics = async () => {
    try {
      setIsSyncingBiometrics(true);
      const res = await apiFetch('/api/biometrics/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ device_id: 1 })
      });
      const data = await res.json();
      if (res.ok) {
        alert(`⚡ Biometric Sync Successful!\n${data.message}\nTotal Attendance Records Synced: ${data.recordsSynced}`);
        fetchDashboardStats();
      }
    } catch (err) {
      alert('Error connecting to biometric terminal.');
    } finally {
      setIsSyncingBiometrics(false);
    }
  };

  // IF NOT AUTHENTICATED: RENDER LOGIN PAGE FIRST!
  if (!isAuthenticated) {
    return (
      <LoginPage
        institutions={institutions}
        institutionsLoading={institutionsLoading}
        institutionsError={institutionsError}
        onRetryInstitutions={retryInstitutions}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // MAIN ERP LAYOUT (WHEN AUTHENTICATED)
  return (
    <div className="app-container">
      {/* Dynamic Role-Based Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        selectedInstitution={selectedInstitution}
      />

      <div className="app-main">
        {/* Topbar with 12 Institutional Selector & Quick Switch */}
        <Topbar
          institutions={institutions}
          selectedInstitution={selectedInstitution}
          setSelectedInstitution={setSelectedInstitution}
          currentUser={currentUser}
          onSyncBiometrics={handleSyncBiometrics}
          isSyncingBiometrics={isSyncingBiometrics}
          notifications={notifications}
          onMarkNotificationsRead={markNotificationsRead}
        />

        {/* Dynamic Content Panel */}
        <main className="app-content">
          {activeTab === 'dashboard' && (
            <Dashboard
              stats={stats}
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
              setActiveTab={setActiveTab}
              onSyncBiometrics={handleSyncBiometrics}
              isSyncingBiometrics={isSyncingBiometrics}
            />
          )}

          {activeTab === 'faculty_profile' && (
            <FacultyPersonalProfile
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceModule
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
              onSyncBiometrics={handleSyncBiometrics}
              isSyncingBiometrics={isSyncingBiometrics}
              onNotify={addNotification}
            />
          )}

          {activeTab === 'students' && (
            <StudentManagement
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
              setActiveTab={setActiveTab}
              setSelectedStudentForDoc={setSelectedStudentForDoc}
              onNotify={addNotification}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentGenerationEngine
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
              selectedStudentForDoc={selectedStudentForDoc}
            />
          )}

          {activeTab === 'alumni' && (
            <CareerAlumniModule
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'accounts' && (
            <FinanceAccountingModule
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'hr' && (
            <FacultyHRManagement
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
              initialSubTab="payroll"
            />
          )}

          {activeTab === 'faculty' && (
            <FacultyHRManagement
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
              initialSubTab="directory"
            />
          )}

          {activeTab === 'store' && (
            <StoreInventoryModule
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'academics' && (
            <AcademicsExamModule
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'compliance' && (
            <AccreditationComplianceModule
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'library' && (
            <LibraryManagementModule
              selectedInstitution={selectedInstitution}
              currentUser={currentUser}
            />
          )}
        </main>
      </div>
    </div>
  );
}

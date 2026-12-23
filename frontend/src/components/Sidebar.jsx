import React from 'react';
import {
  LayoutGrid,
  Users,
  GraduationCap,
  Award,
  BookOpen,
  IndianRupee,
  Package,
  ShieldCheck,
  ChevronRight,
  ChevronsLeft,
  FileText,
  CalendarCheck,
  UserCheck,
  Landmark,
  CloudSun,
  LogOut
} from 'lucide-react';

export const ROLE_PERMISSIONS = {
  Admin: ['dashboard', 'faculty_profile', 'attendance', 'academics', 'students', 'documents', 'alumni', 'accounts', 'hr', 'faculty', 'store', 'compliance', 'library'],
  Principal: ['dashboard', 'faculty_profile', 'attendance', 'academics', 'students', 'documents', 'alumni', 'hr', 'faculty', 'store', 'compliance', 'library'],
  Clerk: ['dashboard', 'students', 'documents', 'alumni'],
  Faculty: ['dashboard', 'faculty_profile', 'attendance', 'academics', 'students', 'compliance'],
  Account: ['dashboard', 'students', 'accounts', 'hr', 'faculty'],
  Store: ['dashboard', 'store'],
  Librarian: ['dashboard', 'library', 'compliance']
};

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard & KPI', icon: LayoutGrid },
  { id: 'faculty_profile', label: 'My Personal Profile', icon: UserCheck },
  { id: 'attendance', label: 'Student Attendance Marking', icon: CalendarCheck },
  { id: 'academics', label: 'Internal Marks Entry & Exam', icon: Award },
  { id: 'students', label: 'Student Management', icon: GraduationCap },
  { id: 'documents', label: 'Document Generation (Bonafide/LC/15A)', icon: FileText },
  { id: 'alumni', label: 'Placement & Alumni Records', icon: Users },
  { id: 'accounts', label: 'Account Management', icon: IndianRupee },
  { id: 'hr', label: 'HR Management', icon: Landmark },
  { id: 'faculty', label: 'Teacher Management', icon: Users },
  { id: 'store', label: 'Asset & Inventory Management', icon: Package },
  { id: 'compliance', label: 'NAAC/NBA Management', icon: ShieldCheck }
];

export default function Sidebar({ activeTab, setActiveTab, currentUser, onLogout, selectedInstitution }) {
  const userRole = currentUser?.role || 'Admin';
  const allowedTabIds = ROLE_PERMISSIONS[userRole] || ROLE_PERMISSIONS.Admin;
  const filteredMenuItems = MENU_ITEMS.filter(item => allowedTabIds.includes(item.id));

  return (
    <aside className="app-sidebar no-print">
      {/* Brand Header */}
      <div className="sidebar-header">
        <div className="sidebar-brand-left">
          <div className="sidebar-brand-crest">
            <img
              src="/belhekar_logo.svg"
              alt="Belhekar Crest"
              className="sidebar-crest-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/belhekar_logo_official.png';
              }}
            />
          </div>
          <div className="sidebar-brand-text">
            <h2>BELHEKAR <span className="erp-highlight">ERP</span></h2>
            <span>Group of Institutes</span>
          </div>
        </div>
        <button className="sidebar-collapse-btn" title="Collapse sidebar">
          <ChevronsLeft size={16} />
        </button>
      </div>

      {/* Main Navigation Menu */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">MAIN MENU ({userRole.toUpperCase()})</div>
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <div
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <div className="nav-item-left">
                <Icon size={16} />
                <span>{item.label}</span>
              </div>
              <ChevronRight size={13} className="nav-item-chevron" />
            </div>
          );
        })}
      </nav>

      {/* Weather Widget & Bottom Footer */}
      <div className="sidebar-bottom-panel">
        <div className="sidebar-weather-widget" title="Current Campus Weather">
          <div className="weather-widget-left">
            <div className="weather-icon-wrapper">
              <CloudSun size={20} color="#f59e0b" />
            </div>
            <div className="weather-details">
              <span className="weather-temp">24°C</span>
              <span className="weather-status">Mostly clear</span>
            </div>
          </div>
          <ChevronRight size={14} className="weather-chevron" />
        </div>

        {/* Subtle Quick Logout / Switch Action */}
        <button
          onClick={onLogout}
          className="sidebar-logout-btn"
          title="Logout / Switch College"
        >
          <LogOut size={13} />
          <span>Switch / Logout</span>
        </button>
      </div>
    </aside>
  );
}


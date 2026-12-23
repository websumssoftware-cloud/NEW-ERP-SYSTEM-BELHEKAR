import { apiFetch } from '../api';
import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  CreditCard,
  Building,
  Save,
  CheckCircle2,
  Calendar,
  Award,
  ShieldCheck,
  BookOpen,
  CalendarCheck,
  Printer,
  Sparkles,
  Heart,
  Droplet,
  Flag,
  Users,
  Activity,
  ChevronDown,
  Camera,
  BadgeCheck,
  Upload
} from 'lucide-react';

export default function FacultyPersonalProfile({
  selectedInstitution,
  currentUser,
  setActiveTab
}) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('personal'); // 'personal', 'academic', 'contact', 'payroll', 'schedule'
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState({
    id: null,
    institution_id: selectedInstitution?.id || null,
    full_name: currentUser?.full_name || '',
    avatar_url: '/faculty_avatar_default.jpg',
    dob: '',
    gender: '',
    category: '',
    father_name: '',
    mother_name: '',
    marital_status: '',
    blood_group: '',
    nationality: '',
    year_of_joining: '',
    department: '',
    designation: '',
    qualification: '',
    email: currentUser?.email || '',
    mobile_no: '',
    emergency_mobile: '',
    address: '',
    pan_no: '',
    aadhar_no: '',
    abc_id: '',
    bank_account_no: '',
    bank_ifsc: '',
    bank_branch: '',
    base_salary: '',
    specialization: '',
    epf_no: '',
    research_publications: ''
  });
  const profileFields = [
    'full_name', 'dob', 'gender', 'category', 'father_name', 'mother_name',
    'marital_status', 'blood_group', 'nationality', 'year_of_joining',
    'department', 'designation', 'qualification', 'email', 'mobile_no',
    'emergency_mobile', 'address', 'pan_no', 'aadhar_no', 'abc_id',
    'bank_account_no', 'bank_ifsc', 'bank_branch', 'base_salary',
    'specialization', 'epf_no', 'research_publications'
  ];
  const profileCompleteness = Math.round(
    (profileFields.filter(field => String(profile[field] ?? '').trim()).length / profileFields.length) * 100
  );
  const serviceYears = Number.isFinite(Number(profile.year_of_joining)) && profile.year_of_joining
    ? `${Math.max(0, new Date().getFullYear() - Number(profile.year_of_joining))} Years`
    : '—';

  // Fetch faculty profile from backend
  const fetchProfile = async () => {
    try {
      setLoading(true);
      if (!selectedInstitution?.id || (!currentUser?.email && !currentUser?.username)) {
        setProfile(prev => ({ ...prev, id: null }));
        return;
      }
      const email = currentUser?.email || '';
      const username = currentUser?.username || '';
      const instId = selectedInstitution.id;

      const res = await apiFetch(`/api/faculty/me?email=${encodeURIComponent(email)}&username=${encodeURIComponent(username)}&institution_id=${instId}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(prev => ({ ...prev, ...data }));
      } else if (res.status === 404) {
        setProfile(prev => ({ ...prev, id: null }));
      } else {
        throw new Error(`Could not load faculty profile (${res.status}).`);
      }
    } catch (err) {
      console.error('Error fetching faculty profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const savedAvatar = localStorage.getItem('faculty_profile_avatar');
    if (savedAvatar) {
      setProfile(prev => ({ ...prev, avatar_url: savedAvatar }));
    }
    fetchProfile();
  }, [selectedInstitution, currentUser]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const photoUrl = uploadEvent.target.result;
        setProfile(prev => ({ ...prev, avatar_url: photoUrl }));
        try {
          localStorage.setItem('faculty_profile_avatar', photoUrl);
        } catch (err) {
          console.warn('Storage limit for avatar:', err);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (field, val) => {
    setProfile(prev => ({ ...prev, [field]: val }));
  };

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    try {
      if (!selectedInstitution?.id) throw new Error('Select an institution before saving.');
      setSaving(true);
      const payload = {
        ...profile,
        institution_id: selectedInstitution?.id
      };

      let res;
      if (profile.id) {
        res = await apiFetch(`/api/faculty/${profile.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await apiFetch('/api/faculty', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Could not create faculty profile.');
        const created = await res.json();
        if (created && created.id) {
          setProfile(prev => ({ ...prev, id: created.id }));
        }
      }

      if (!res.ok) throw new Error('Could not save faculty profile.');
      setSaveError('');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error('Error saving faculty profile:', err);
      setSaveSuccess(false);
      setSaveError(err.message || 'Could not save faculty profile.');
    } finally {
      setSaving(false);
    }
  };

  // Initials generator
  const getInitials = (name) => {
    if (!name) return '—';
    const clean = name.replace(/Prof\.|Dr\.|Mr\.|Mrs\.|Ms\./gi, '').trim();
    const parts = clean.split(' ').filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return clean.slice(0, 2).toUpperCase() || 'SK';
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '10px 10px 40px 10px' }}>
      {/* 1. EXECUTIVE FACULTY HERO HEADER - PROFESSIONAL PREMIUM DESIGN */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #091e3a 0%, #102a4e 45%, #1a365d 100%)',
          borderRadius: '20px',
          padding: '24px 28px',
          marginBottom: '20px',
          boxShadow: '0 12px 30px -6px rgba(10, 25, 47, 0.35)',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '22px',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          overflow: 'hidden'
        }}
      >
        {/* Subtle executive glow & geometric aura */}
        <div
          style={{
            position: 'absolute',
            right: '-60px',
            top: '-60px',
            width: '280px',
            height: '280px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.18) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '30%',
            bottom: '-80px',
            width: '320px',
            height: '180px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />

        {/* Hidden file input for uploading custom photo */}
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          accept="image/*"
          onChange={handlePhotoUpload}
        />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '22px', flex: '1', minWidth: '320px' }}>
          {/* Executive Profile Photo Container */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div
              style={{
                width: '88px',
                height: '88px',
                borderRadius: '50%',
                padding: '3px',
                background: 'linear-gradient(135deg, #38bdf8 0%, #3b82f6 50%, #6366f1 100%)',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
                cursor: 'pointer'
              }}
              onClick={() => fileInputRef.current?.click()}
              title="Click to change profile photo"
            >
              <img
                src={profile.avatar_url || '/faculty_avatar_default.jpg'}
                alt={profile.full_name}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  display: 'block',
                  background: '#1e293b'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/faculty_avatar_default.jpg';
                }}
              />
            </div>

            {/* Quick Upload Camera Badge */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                position: 'absolute',
                bottom: '0px',
                right: '0px',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: '#2563eb',
                border: '2px solid #ffffff',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                transition: 'transform 0.2s ease'
              }}
              title="Upload new profile picture"
            >
              <Camera size={14} />
            </button>
          </div>

          {/* Profile Identity & Details */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <h1 style={{ fontSize: '23px', fontWeight: '800', color: '#ffffff', margin: 0, letterSpacing: '-0.3px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {profile.full_name}
                <BadgeCheck size={20} color="#38bdf8" />
              </h1>
              <span
                style={{
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  color: '#ffffff',
                  padding: '2.5px 10px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  fontWeight: '800',
                  letterSpacing: '0.5px',
                  boxShadow: '0 2px 8px rgba(217, 119, 6, 0.35)',
                  textTransform: 'uppercase'
                }}
              >
                {currentUser?.role || ''}
              </span>
            </div>

            {/* Designation & Education Pill Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
              <span
                style={{
                  background: 'rgba(59, 130, 246, 0.18)',
                  color: '#93c5fd',
                  border: '1px solid rgba(147, 197, 253, 0.35)',
                  padding: '4px 12px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Briefcase size={13} color="#60a5fa" />
                <span>{profile.designation}</span>
              </span>

              <span
                style={{
                  background: 'rgba(16, 185, 129, 0.16)',
                  color: '#6ee7b7',
                  border: '1px solid rgba(110, 231, 183, 0.35)',
                  padding: '4px 12px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <GraduationCap size={14} color="#34d399" />
                <span>{profile.qualification}</span>
              </span>
            </div>

            {/* Department, ID & Accreditation Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '12px', color: '#cbd5e1', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Building size={13} color="#94a3b8" />
                <span>{profile.department}</span>
              </span>
              <span style={{ opacity: 0.4 }}>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <CreditCard size={13} color="#94a3b8" />
                <span>ID: {profile.abc_id}</span>
              </span>
              <span style={{ opacity: 0.4 }}>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#86efac' }}>
                <ShieldCheck size={13} />
                <span>{profile.status || ''}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              borderRadius: '10px',
              padding: '9px 16px',
              fontWeight: '600',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backdropFilter: 'blur(4px)'
            }}
          >
            <Camera size={14} />
            <span>Upload Photo</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            style={{
              background: '#ffffff',
              color: '#0f172a',
              border: 'none',
              borderRadius: '10px',
              padding: '9px 18px',
              fontWeight: '700',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
            }}
          >
            <Printer size={15} color="#2563eb" />
            <span>Print Dossier</span>
          </button>

          <button
            type="button"
            onClick={handleSaveProfile}
            disabled={saving}
            style={{
              background: saveSuccess ? '#10b981' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '9px 20px',
              fontWeight: '700',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              cursor: saving ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)',
              transition: 'all 0.2s ease'
            }}
          >
            {saveSuccess ? <CheckCircle2 size={15} /> : <Save size={15} />}
            <span>{saving ? 'Saving...' : saveSuccess ? 'Profile Saved!' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* 2. STAT KPI CARDS (Matching 4-card row) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        {/* Card 1: Service Experience */}
        <div style={{
          background: '#ffffff',
          borderRadius: '18px',
          padding: '18px 20px',
          border: '1px solid #f1f5f9',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Calendar size={22} />
            </div>
            <div>
              <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Service Experience</div>
              <div style={{ fontSize: '21px', fontWeight: '800', color: '#0f172a', lineHeight: '1.2', marginTop: '2px' }}>{serviceYears}</div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Total Tenure</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '44px' }}>
            <span style={{ color: '#10b981', fontSize: '15px', fontWeight: '800' }}>↗</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '18px' }}>
              <div style={{ width: '3.5px', height: '8px', background: '#a7f3d0', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '12px', background: '#6ee7b7', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '10px', background: '#34d399', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '15px', background: '#10b981', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '18px', background: '#059669', borderRadius: '2px' }} />
            </div>
          </div>
        </div>

        {/* Card 2: Assigned Courses */}
        <div style={{
          background: '#ffffff',
          borderRadius: '18px',
          padding: '18px 20px',
          border: '1px solid #f1f5f9',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <BookOpen size={22} />
            </div>
            <div>
              <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Assigned Courses</div>
              <div style={{ fontSize: '21px', fontWeight: '800', color: '#0f172a', lineHeight: '1.2', marginTop: '2px' }}>—</div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>No course assignment data</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '44px' }}>
            <span style={{ color: '#3b82f6', fontSize: '15px', fontWeight: '800' }}>↗</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '18px' }}>
              <div style={{ width: '3.5px', height: '7px', background: '#bfdbfe', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '10px', background: '#93c5fd', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '14px', background: '#60a5fa', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '16px', background: '#3b82f6', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '18px', background: '#2563eb', borderRadius: '2px' }} />
            </div>
          </div>
        </div>

        {/* Card 3: Profile Completeness */}
        <div style={{
          background: '#ffffff',
          borderRadius: '18px',
          padding: '18px 20px',
          border: '1px solid #f1f5f9',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: '#fff1f2', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Profile Completeness</div>
              <div style={{ fontSize: '21px', fontWeight: '800', color: '#f43f5e', lineHeight: '1.2', marginTop: '2px' }}>{profileCompleteness}%</div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Profile fields completed</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-end', height: '44px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '18px' }}>
              <div style={{ width: '3.5px', height: '8px', background: '#fecdd3', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '11px', background: '#fda4af', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '14px', background: '#fb7185', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '16px', background: '#f43f5e', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '18px', background: '#e11d48', borderRadius: '2px' }} />
            </div>
          </div>
        </div>

        {/* Card 4: Monthly Base Scale */}
        <div style={{
          background: '#ffffff',
          borderRadius: '18px',
          padding: '18px 20px',
          border: '1px solid #f1f5f9',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: '#fff7ed', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <CreditCard size={22} />
            </div>
            <div>
              <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Monthly Base Scale</div>
              <div style={{ fontSize: '21px', fontWeight: '800', color: '#ea580c', lineHeight: '1.2', marginTop: '2px' }}>
                {profile.base_salary ? `₹${Number(profile.base_salary).toLocaleString('en-IN')}` : '—'}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Current Pay Scale</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '44px' }}>
            <span style={{ color: '#ea580c', fontSize: '15px', fontWeight: '800' }}>⌃</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '18px' }}>
              <div style={{ width: '3.5px', height: '7px', background: '#fed7aa', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '11px', background: '#fdba74', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '13px', background: '#fb923c', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '16px', background: '#f97316', borderRadius: '2px' }} />
              <div style={{ width: '3.5px', height: '18px', background: '#ea580c', borderRadius: '2px' }} />
            </div>
          </div>
        </div>
      </div>

      {saveError && (
        <div role="alert" style={{ marginBottom: '16px', color: '#b91c1c', fontSize: '13px', fontWeight: '600' }}>
          {saveError}
        </div>
      )}

      {/* 3. NAVIGATION PILL TABS */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'personal', label: 'Personal & Identity Details', icon: User },
          { id: 'academic', label: 'Academic, UGC & Research', icon: GraduationCap },
          { id: 'contact', label: 'Contact & Residence', icon: Mail },
          { id: 'payroll', label: 'Statutory, Bank & Payroll', icon: CreditCard },
          { id: 'schedule', label: 'Teaching Courses & Quick Actions', icon: BookOpen }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              style={{
                background: isActive ? 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' : '#ffffff',
                color: isActive ? '#ffffff' : '#475569',
                border: isActive ? 'none' : '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '11px 20px',
                fontSize: '13.5px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: isActive ? '0 4px 14px rgba(79, 70, 229, 0.35)' : '0 1px 3px rgba(0,0,0,0.02)',
                transition: 'all 0.15s ease'
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. CONTENT FORM CARDS */}
      <form onSubmit={handleSaveProfile}>
        {/* SUB-TAB 1: PERSONAL & IDENTITY DETAILS */}
        {activeSubTab === 'personal' && (
          <div style={{
            background: '#ffffff',
            borderRadius: '22px',
            padding: '28px 32px',
            border: '1px solid #f1f5f9',
            boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
          }}>
            {/* Header with verified badge */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#f5f3ff', color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.2px' }}>
                    Personal Identification & Demographics
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '2px 0 0 0' }}>
                    Basic personal information and identity details
                  </p>
                </div>
              </div>
            </div>

            {/* 3-Column Form Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px 24px' }}>
              {/* Faculty Full Name */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Faculty Full Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.full_name || ''}
                    onChange={(e) => handleChange('full_name', e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Date of Birth */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Date of Birth
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Calendar size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="date"
                    value={profile.dob || ''}
                    onChange={(e) => handleChange('dob', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Gender */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Gender
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Activity size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <select
                    value={profile.gender || ''}
                    onChange={(e) => handleChange('gender', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '30px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Social Category */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Social Category
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Users size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <select
                    value={profile.category || ''}
                    onChange={(e) => handleChange('category', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '30px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Open / General">Open / General</option>
                    <option value="OBC">OBC</option>
                    <option value="EWS">EWS</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="NT / VJ">NT / VJ</option>
                  </select>
                </div>
              </div>

              {/* Father's / Spouse Name */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Father's / Spouse Name
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.father_name || ''}
                    onChange={(e) => handleChange('father_name', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Mother's Name */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Mother's Name
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <User size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.mother_name || ''}
                    onChange={(e) => handleChange('mother_name', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Marital Status */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Marital Status
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Heart size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <select
                    value={profile.marital_status || ''}
                    onChange={(e) => handleChange('marital_status', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '30px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Married">Married</option>
                    <option value="Unmarried">Unmarried</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Blood Group */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Blood Group
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Droplet size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <select
                    value={profile.blood_group || ''}
                    onChange={(e) => handleChange('blood_group', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '30px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="O+">O+</option>
                    <option value="A+">A+</option>
                    <option value="B+">B+</option>
                    <option value="AB+">AB+</option>
                    <option value="O-">O-</option>
                    <option value="A-">A-</option>
                    <option value="B-">B-</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              {/* Nationality */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Nationality
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Flag size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.nationality || ''}
                    onChange={(e) => handleChange('nationality', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: ACADEMIC & RESEARCH */}
        {activeSubTab === 'academic' && (
          <div style={{
            background: '#ffffff',
            borderRadius: '22px',
            padding: '28px 32px',
            border: '1px solid #f1f5f9',
            boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.2px' }}>
                    Academic Qualifications, UGC/AICTE Cadre & Research Publications
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '2px 0 0 0' }}>
                    University qualifications, academic cadre, publications and ABC identifier
                  </p>
                </div>
              </div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 14px',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '20px',
                color: '#1d4ed8',
                fontSize: '12.5px',
                fontWeight: '700'
              }}>
                <Award size={14} />
                <span>UGC Cadre</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px 24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Assigned Department <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Building size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.department || ''}
                    onChange={(e) => handleChange('department', e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Designation / Academic Cadre <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Award size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.designation || ''}
                    onChange={(e) => handleChange('designation', e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Highest Educational Qualification <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <GraduationCap size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.qualification || ''}
                    onChange={(e) => handleChange('qualification', e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Year of Joining Campus
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Calendar size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.year_of_joining || ''}
                    onChange={(e) => handleChange('year_of_joining', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Academic Bank of Credits (ABC / APAAR ID)
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <CreditCard size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.abc_id || ''}
                    placeholder="FAC-ABC-001"
                    onChange={(e) => handleChange('abc_id', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Core Specialization / Teaching Domains
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Sparkles size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.specialization || ''}
                    placeholder="e.g. Financial Analytics, Strategic Management"
                    onChange={(e) => handleChange('specialization', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Research Papers, Books & Conference Publications (UGC/Scopus)
                </label>
                <textarea
                  rows={3}
                  value={profile.research_publications || ''}
                  onChange={(e) => handleChange('research_publications', e.target.value)}
                  placeholder="List published research papers, ISBN books, or national conferences..."
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    fontSize: '13.5px',
                    color: '#0f172a',
                    fontWeight: '500',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: CONTACT & RESIDENCE */}
        {activeSubTab === 'contact' && (
          <div style={{
            background: '#ffffff',
            borderRadius: '22px',
            padding: '28px 32px',
            border: '1px solid #f1f5f9',
            boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Mail size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.2px' }}>
                    Communication Channels & Campus Residential Address
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '2px 0 0 0' }}>
                    Official contact channels and staff quarter residence
                  </p>
                </div>
              </div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 14px',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '20px',
                color: '#059669',
                fontSize: '12.5px',
                fontWeight: '700'
              }}>
                <CheckCircle2 size={14} />
                <span>Verified Contact</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px 24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Official Email Address <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="email"
                    value={profile.email || ''}
                    onChange={(e) => handleChange('email', e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Primary Mobile Number <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="tel"
                    value={profile.mobile_no || ''}
                    onChange={(e) => handleChange('mobile_no', e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Emergency Contact Number
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="tel"
                    value={profile.emergency_mobile || ''}
                    onChange={(e) => handleChange('emergency_mobile', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Full Residential / Campus Staff Quarter Address
                </label>
                <textarea
                  rows={3}
                  value={profile.address || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Staff Quarter Number, Campus Residence, City, District, PIN Code"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    fontSize: '13.5px',
                    color: '#0f172a',
                    fontWeight: '500',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 4: STATUTORY, BANK & PAYROLL */}
        {activeSubTab === 'payroll' && (
          <div style={{
            background: '#ffffff',
            borderRadius: '22px',
            padding: '28px 32px',
            border: '1px solid #f1f5f9',
            boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#fff7ed', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CreditCard size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.2px' }}>
                    Statutory Identifiers, Bank Account & Payroll Parameters
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '2px 0 0 0' }}>
                    Income tax PAN, direct salary credit account, EPF and base scale
                  </p>
                </div>
              </div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 14px',
                background: '#fff7ed',
                border: '1px solid #fed7aa',
                borderRadius: '20px',
                color: '#c2410c',
                fontSize: '12.5px',
                fontWeight: '700'
              }}>
                <ShieldCheck size={14} />
                <span>Payroll Verified</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px 24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Permanent Account Number (PAN) <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <CreditCard size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.pan_no || ''}
                    placeholder="ABCPS9821K"
                    onChange={(e) => handleChange('pan_no', e.target.value.toUpperCase())}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '700',
                      fontFamily: 'monospace',
                      textTransform: 'uppercase',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Bank Account Number <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <CreditCard size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.bank_account_no || ''}
                    placeholder="Salary Account Number"
                    onChange={(e) => handleChange('bank_account_no', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '700',
                      fontFamily: 'monospace',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Bank IFSC Code <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Building size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.bank_ifsc || ''}
                    placeholder="SBIN0001245"
                    onChange={(e) => handleChange('bank_ifsc', e.target.value.toUpperCase())}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '700',
                      fontFamily: 'monospace',
                      textTransform: 'uppercase',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Bank Branch Name
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <MapPin size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.bank_branch || ''}
                    placeholder="Sangamner Main Branch"
                    onChange={(e) => handleChange('bank_branch', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  Monthly Base Scale (₹)
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <CreditCard size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="number"
                    value={profile.base_salary ?? ''}
                    onChange={(e) => handleChange('base_salary', Number(e.target.value))}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '700',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                  EPF / UAN Member Number
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <ShieldCheck size={16} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={profile.epf_no || ''}
                    placeholder="MH/PUN/0088921/000/0042"
                    onChange={(e) => handleChange('epf_no', e.target.value)}
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingLeft: '42px',
                      paddingRight: '14px',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      background: '#ffffff',
                      fontSize: '13.5px',
                      color: '#0f172a',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 5: ASSIGNED COURSES & QUICK ACTION CONSOLE */}
        {activeSubTab === 'schedule' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Quick Action Highlights Banner */}
            <div style={{
              background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
              border: '1px solid #bfdbfe',
              borderRadius: '20px',
              padding: '20px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={20} color="#2563eb" />
                  <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#1e40af', margin: 0 }}>
                    Active Teaching Roster & Fast Workstation Links
                  </h3>
                </div>
                <p style={{ fontSize: '13px', color: '#1e3a8a', margin: '4px 0 0 0' }}>
                  One-click access to mark student roll calls and enter Bloom's Taxonomy internal marks for your assigned courses.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab && setActiveTab('attendance')}
                  style={{
                    background: '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '10px 18px',
                    fontSize: '13px',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)'
                  }}
                >
                  <CalendarCheck size={16} />
                  <span>Mark Student Attendance</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab && setActiveTab('academics')}
                  style={{
                    background: '#059669',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '10px 18px',
                    fontSize: '13px',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)'
                  }}
                >
                  <Award size={16} />
                  <span>Enter Internal Marks</span>
                </button>
              </div>
            </div>

            <div role="status" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', color: '#64748b' }}>
              Course assignments are not available from the current data source.
            </div>
          </div>
        )}

        {/* Floating Bottom Save Bar */}
        <div style={{
          marginTop: '24px',
          background: '#ffffff',
          borderRadius: '16px',
          padding: '16px 24px',
          border: '1px solid #f1f5f9',
          boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={18} color="#6366f1" />
            <span style={{ fontSize: '13px', color: '#475569', fontWeight: '600' }}>
              Changes are saved to the active faculty record.
            </span>
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              background: saveSuccess ? '#10b981' : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 28px',
              fontWeight: '700',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: saving ? 'not-allowed' : 'pointer',
              boxShadow: '0 6px 18px rgba(99, 102, 241, 0.35)'
            }}
          >
            {saveSuccess ? <CheckCircle2 size={18} /> : <Save size={18} />}
            <span>{saving ? 'Updating Ledger...' : saveSuccess ? 'Profile Saved Successfully!' : 'Save & Update Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

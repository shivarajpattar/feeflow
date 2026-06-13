'use client';
import { useState } from 'react';
import { useData } from '@/lib/DataContext';
import { Settings, User, School, RefreshCw, Save, Check } from 'lucide-react';

export default function SettingsPage() {
  const { settings, updateSettings, resetData } = useData();
  const [form, setForm] = useState({
    institutionName: settings?.institutionName || 'Sri Renuka College',
    academicYear: settings?.academicYear || '2024-25',
    adminName: settings?.adminName || 'Admin User',
    adminEmail: settings?.adminEmail || 'admin@feeflow.com',
  });
  const [saved, setSaved] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="page-container" style={{ maxWidth: 680 }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Settings size={22} /> Settings
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 3 }}>Manage institution and system preferences</p>
      </div>

      <div className="card" style={{ padding: 26, marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <School size={15} color="var(--yellow-hover)" /> Institution Details
        </h3>
        <div className="grid-2">
          <div><label className="form-label">Institution Name</label><input value={form.institutionName} onChange={e => setForm({ ...form, institutionName: e.target.value })} className="form-input" /></div>
          <div><label className="form-label">Academic Year</label><input value={form.academicYear} onChange={e => setForm({ ...form, academicYear: e.target.value })} className="form-input" /></div>
        </div>
      </div>

      <div className="card" style={{ padding: 26, marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <User size={15} color="var(--yellow-hover)" /> Admin Profile
        </h3>
        <div className="grid-2">
          <div><label className="form-label">Admin Name</label><input value={form.adminName} onChange={e => setForm({ ...form, adminName: e.target.value })} className="form-input" /></div>
          <div><label className="form-label">Admin Email</label><input type="email" value={form.adminEmail} onChange={e => setForm({ ...form, adminEmail: e.target.value })} className="form-input" /></div>
        </div>
      </div>

      <div className="card" style={{ padding: 26, marginBottom: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>App Information</h3>
        {[
          ['App Name', 'FeeFlow'],
          ['Version', '1.0.0'],
          ['Framework', 'Next.js 15'],
          ['Developed by', 'Unifiro Labs'],
          ['Data Storage', 'Local JSON + localStorage'],
        ].map(([label, val]) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{val}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
        <button onClick={() => setResetConfirm(true)} className="btn-danger">
          <RefreshCw size={14} /> Reset to Demo Data
        </button>
        <button onClick={handleSave} className="btn-primary">
          {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Settings</>}
        </button>
      </div>

      {resetConfirm && (
        <div className="modal-overlay" onClick={() => setResetConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: 370, padding: 30 }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 22 }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Reset All Data?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>This will restore all 50 demo students and delete any changes you&apos;ve made.</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setResetConfirm(false)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button onClick={() => { resetData(); setResetConfirm(false); }} className="btn-danger" style={{ flex: 1, justifyContent: 'center' }}>Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useData } from '@/lib/DataContext';
import { formatCurrency, formatDate, getStudentPaidAmount, getStudentStatus } from '@/lib/utils';
import { Plus, Search, Eye, Pencil, Trash2, X, ChevronDown, Download, SlidersHorizontal } from 'lucide-react';

const COURSES = ['All', 'BCA', 'BBA', 'B.Com', 'MCA', 'MBA'];
const STATUSES = ['All', 'paid', 'partial', 'overdue', 'pending'];

function StatusBadge({ status }) {
  const dot = { width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block', marginRight: 5 };
  return (
    <span className={`badge-${status}`}>
      <span style={dot} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function StudentModal({ student, feeStructures, onClose, onSave }) {
  const [form, setForm] = useState(student || {
    name: '', mobile: '', parentName: '', parentMobile: '',
    course: 'BCA', feeStructureId: 'FS001',
    admissionDate: new Date().toISOString().split('T')[0],
    email: '', address: '',
  });

  const handleChange = e => {
    const { name, value } = e.target;
    let updated = { ...form, [name]: value };
    if (name === 'course') {
      const fs = feeStructures.find(f => f.course === value);
      if (fs) { updated.feeStructureId = fs.id; updated.totalFee = fs.totalFee; }
    }
    if (name === 'feeStructureId') {
      const fs = feeStructures.find(f => f.id === value);
      if (fs) updated.totalFee = fs.totalFee;
    }
    setForm(updated);
  };

  const handleSubmit = e => {
    e.preventDefault();
    const fs = feeStructures.find(f => f.id === form.feeStructureId);
    onSave({ ...form, totalFee: fs?.totalFee || 0 });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 580 }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '22px 26px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>{student ? 'Edit Student' : 'Add New Student'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ padding: '22px 26px' }}>
          <div className="grid-2">
            {[
              ['name', 'Full Name', 'text', true],
              ['mobile', 'Mobile Number', 'tel', true],
              ['parentName', 'Parent Name', 'text', false],
              ['parentMobile', 'Parent Mobile', 'tel', false],
              ['email', 'Email Address', 'email', false],
              ['address', 'Address', 'text', false],
              ['admissionDate', 'Admission Date', 'date', true],
            ].map(([name, label, type, req]) => (
              <div key={name}>
                <label className="form-label">{label}{req && ' *'}</label>
                <input name={name} type={type} value={form[name] || ''} onChange={handleChange} className="form-input" required={req} />
              </div>
            ))}
            <div>
              <label className="form-label">Course *</label>
              <select name="course" value={form.course} onChange={handleChange} className="form-input form-select" required>
                {COURSES.slice(1).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Fee Structure *</label>
              <select name="feeStructureId" value={form.feeStructureId} onChange={handleChange} className="form-input form-select" required>
                {feeStructures.map(f => <option key={f.id} value={f.id}>{f.course} — {formatCurrency(f.totalFee)}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{student ? 'Update' : 'Add'} Student</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StudentsPage() {
  const { students, payments, feeStructures, addStudent, updateStudent, deleteStudent } = useData();
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [modal, setModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [selected, setSelected] = useState(new Set());

  const filtered = useMemo(() => students.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.mobile.includes(q);
    const matchCourse = filterCourse === 'All' || s.course === filterCourse;
    const status = getStudentStatus(s, payments, feeStructures);
    const matchStatus = filterStatus === 'All' || status === filterStatus;
    return matchSearch && matchCourse && matchStatus;
  }), [students, payments, feeStructures, search, filterCourse, filterStatus]);

  const toggleSelect = id => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };
  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(s => s.id)));
  };

  const handleSave = data => {
    if (modal === 'add') addStudent(data);
    else updateStudent(modal.id, data);
    setModal(null);
  };

  // Status counts for quick filter pills
  const counts = STATUSES.slice(1).reduce((acc, s) => {
    acc[s] = students.filter(st => getStudentStatus(st, payments, feeStructures) === s).length;
    return acc;
  }, {});

  return (
    <div className="page-container" style={{ minHeight: '100%' }}>
      {/* Header */}
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>Students</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 3 }}>
          {filtered.length} of {students.length} students
        </p>
      </div>

      {/* Stat pills */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        {[
          { label: 'All', val: students.length, color: '#1C1C1C', bg: '#1C1C1C', textColor: '#fff' },
          { label: 'Paid', val: counts.paid, color: '#059669', bg: '#ECFDF5', textColor: '#059669' },
          { label: 'Partial', val: counts.partial, color: '#D97706', bg: '#FFFBEB', textColor: '#D97706' },
          { label: 'Overdue', val: counts.overdue, color: '#DC2626', bg: '#FEF2F2', textColor: '#DC2626' },
          { label: 'Pending', val: counts.pending, color: '#71717A', bg: '#F4F4F5', textColor: '#71717A' },
        ].map(({ label, val, bg, textColor }) => (
          <button key={label} onClick={() => setFilterStatus(label === 'All' ? 'All' : label.toLowerCase())}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 10, border: 'none', background: (filterStatus === label.toLowerCase() || (label === 'All' && filterStatus === 'All')) ? bg : 'white', color: (filterStatus === label.toLowerCase() || (label === 'All' && filterStatus === 'All')) ? textColor : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600, fontSize: 13, fontFamily: 'Inter, sans-serif', border: '1px solid var(--border-light)', transition: 'all 0.15s' }}>
            <span style={{ fontSize: 15, fontWeight: 800 }}>{val}</span>
            {label}
          </button>
        ))}
      </div>

      {/* Table Card */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Table toolbar */}
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Filters */}
          <select value={filterCourse} onChange={e => setFilterCourse(e.target.value)} className="filter-pill form-select" style={{ fontSize: 12, padding: '5px 28px 5px 10px', borderRadius: 8 }}>
            {COURSES.map(c => <option key={c}>{c === 'All' ? 'All Courses' : c}</option>)}
          </select>

          {/* Search */}
          <div className="search-box" style={{ flex: 1, minWidth: 180 }}>
            <Search size={14} />
            <input placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}><X size={12} /></button>}
          </div>

          <button className="btn-secondary" style={{ padding: '7px 12px', fontSize: 12 }}><SlidersHorizontal size={13} /> Filter</button>
          <button className="btn-secondary" style={{ padding: '7px 12px', fontSize: 12 }}><Download size={13} /> Export</button>
          <button className="btn-primary" onClick={() => setModal('add')}><Plus size={14} /> Add Student</button>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 44, paddingRight: 8 }}>
                  <input type="checkbox" className="checkbox" checked={selected.size === filtered.length && filtered.length > 0} onChange={toggleAll} />
                </th>
                <th>Name ↕</th>
                <th>Course ↕</th>
                <th>Mobile ↕</th>
                <th>Total Fee ↕</th>
                <th>Paid ↕</th>
                <th>Admission ↕</th>
                <th>Status ↕</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40, fontSize: 14 }}>No students found</td></tr>
              ) : filtered.map(s => {
                const paid = getStudentPaidAmount(s.id, payments);
                const status = getStudentStatus(s, payments, feeStructures);
                const isSelected = selected.has(s.id);
                return (
                  <tr key={s.id} className={isSelected ? 'selected' : ''} onClick={() => toggleSelect(s.id)} style={{ cursor: 'pointer' }}>
                    <td style={{ paddingRight: 8 }} onClick={e => e.stopPropagation()}>
                      <input type="checkbox" className="checkbox" checked={isSelected} onChange={() => toggleSelect(s.id)} />
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <Link href={`/students/${s.id}`} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: isSelected ? '#1C1C1C' : '#F0B429', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: 'white', flexShrink: 0 }}>
                          {s.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{s.id}</div>
                        </div>
                      </Link>
                    </td>
                    <td>
                      <span style={{ background: '#F4F4F5', color: 'var(--text-secondary)', padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{s.course}</span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{s.mobile}</td>
                    <td style={{ fontWeight: 700, fontSize: 13 }}>{formatCurrency(s.totalFee)}</td>
                    <td style={{ color: '#059669', fontWeight: 700, fontSize: 13 }}>{formatCurrency(paid)}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{formatDate(s.admissionDate)}</td>
                    <td><StatusBadge status={status} /></td>
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <Link href={`/students/${s.id}`} className="btn-edit" style={{ padding: '5px 9px' }}><Eye size={13} /></Link>
                        <button onClick={() => setModal(s)} className="btn-edit" style={{ padding: '5px 9px' }}><Pencil size={13} /></button>
                        <button onClick={() => setDeleteConfirm(s)} className="btn-danger" style={{ padding: '5px 9px' }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {modal && <StudentModal student={modal === 'add' ? null : modal} feeStructures={feeStructures} onClose={() => setModal(null)} onSave={handleSave} />}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: 380, padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 22 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <Trash2 size={22} color="#DC2626" />
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Delete Student?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                Remove <strong style={{ color: 'var(--text-primary)' }}>{deleteConfirm.name}</strong>? This will also delete all their payment records.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button onClick={() => { deleteStudent(deleteConfirm.id); setDeleteConfirm(null); }} className="btn-danger" style={{ flex: 1, justifyContent: 'center' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import { useState } from 'react';
import { useData } from '@/lib/DataContext';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, Trash2, X, BookOpen, Edit2 } from 'lucide-react';

function FeeStructureModal({ structure, onClose, onSave }) {
  const [course, setCourse] = useState(structure?.course || '');
  const [installments, setInstallments] = useState(
    structure?.installments || [{ no: 1, label: '1st Semester', amount: 0, dueDate: '' }]
  );
  const totalFee = installments.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

  const addInst = () => setInstallments([...installments, { no: installments.length + 1, label: `${installments.length + 1}th Semester`, amount: 0, dueDate: '' }]);
  const removeInst = idx => setInstallments(installments.filter((_, i) => i !== idx).map((inst, i) => ({ ...inst, no: i + 1 })));
  const updateInst = (idx, field, value) => setInstallments(installments.map((inst, i) => i === idx ? { ...inst, [field]: field === 'amount' ? Number(value) : value } : inst));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 540 }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '20px 26px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>{structure ? 'Edit' : 'Create'} Fee Structure</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSave({ course, installments, totalFee }); }} style={{ padding: '22px 26px' }}>
          <div style={{ marginBottom: 18 }}>
            <label className="form-label">Course Name *</label>
            <input value={course} onChange={e => setCourse(e.target.value)} className="form-input" placeholder="e.g. BCA, MBA" required />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <label className="form-label" style={{ margin: 0 }}>Installments</label>
            <button type="button" className="btn-secondary" style={{ padding: '5px 12px', fontSize: 12 }} onClick={addInst}><Plus size={12} /> Add</button>
          </div>
          {installments.map((inst, idx) => (
            <div key={idx} className="grid-installments">
              <input value={inst.label} onChange={e => updateInst(idx, 'label', e.target.value)} className="form-input" placeholder="Label" />
              <input type="number" value={inst.amount || ''} onChange={e => updateInst(idx, 'amount', e.target.value)} className="form-input" placeholder="₹ Amount" min="0" required />
              <input type="date" value={inst.dueDate} onChange={e => updateInst(idx, 'dueDate', e.target.value)} className="form-input" required />
              {installments.length > 1 && (
                <button type="button" onClick={() => removeInst(idx)} className="btn-danger" style={{ padding: '7px 10px' }}><Trash2 size={13} /></button>
              )}
            </div>
          ))}
          <div style={{ background: 'var(--yellow-light)', border: '1px solid var(--yellow-mid)', borderRadius: 10, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, marginBottom: 22 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total Fee</span>
            <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--yellow-hover)' }}>{formatCurrency(totalFee)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{structure ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function FeeStructuresPage() {
  const { feeStructures, students, addFeeStructure, updateFeeStructure, deleteFeeStructure } = useData();
  const [modal, setModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleSave = data => {
    if (modal === 'add') addFeeStructure(data);
    else updateFeeStructure(modal.id, data);
    setModal(null);
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>Fee Structures</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 3 }}>{feeStructures.length} plans configured</p>
        </div>
        <button className="btn-primary" onClick={() => setModal('add')}><Plus size={15} /> Create Plan</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {feeStructures.map(fs => {
          const enrolled = students.filter(s => s.feeStructureId === fs.id).length;
          return (
            <div key={fs.id} className="card card-hover" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--yellow-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--yellow-mid)' }}>
                    <BookOpen size={18} color="var(--yellow-hover)" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>{fs.course}</h3>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{enrolled} students enrolled</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => setModal(fs)} className="btn-edit" style={{ padding: '5px 8px' }}><Edit2 size={13} /></button>
                  <button onClick={() => setDeleteConfirm(fs)} className="btn-danger" style={{ padding: '5px 8px' }}><Trash2 size={13} /></button>
                </div>
              </div>

              <div style={{ background: 'var(--yellow-light)', borderRadius: 10, padding: '12px 14px', marginBottom: 14, border: '1px solid var(--yellow-mid)' }}>
                <div style={{ fontSize: 11, color: 'var(--yellow-hover)', fontWeight: 600, marginBottom: 2 }}>TOTAL FEE</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{formatCurrency(fs.totalFee)}</div>
              </div>

              {fs.installments.map((inst, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: i < fs.installments.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>Installment {inst.no} — {inst.label}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Due: {formatDate(inst.dueDate)}</div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--yellow-hover)' }}>{formatCurrency(inst.amount)}</div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {modal && <FeeStructureModal structure={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: 360, padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Delete Fee Structure?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Delete <strong>{deleteConfirm.course}</strong> plan?</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button onClick={() => { deleteFeeStructure(deleteConfirm.id); setDeleteConfirm(null); }} className="btn-danger" style={{ flex: 1, justifyContent: 'center' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

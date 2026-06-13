'use client';
import { useState } from 'react';
import { useData } from '@/lib/DataContext';
import { formatCurrency } from '@/lib/utils';
import { X, CreditCard, Search } from 'lucide-react';

const METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Card'];

export default function PaymentFormModal({ studentId: preStudentId, defaultInstallment, feeStructure, onClose }) {
  const { students, payments, feeStructures, addPayment } = useData();
  const [studentId, setStudentId] = useState(preStudentId || '');
  const [installmentNo, setInstallmentNo] = useState(defaultInstallment || 1);
  const [amountPaid, setAmountPaid] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [method, setMethod] = useState('UPI');
  const [remarks, setRemarks] = useState('');
  const [success, setSuccess] = useState(false);
  const [studentSearch, setStudentSearch] = useState(preStudentId ? students.find(s => s.id === preStudentId)?.name || '' : '');
  const [showDrop, setShowDrop] = useState(false);

  const selectedStudent = students.find(s => s.id === studentId);
  const structure = feeStructure || feeStructures.find(f => f.id === selectedStudent?.feeStructureId);
  const paidInstallments = new Set(payments.filter(p => p.studentId === studentId).map(p => p.installmentNo));

  const filteredStudents = students.filter(s => {
    const q = studentSearch.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.mobile.includes(q);
  }).slice(0, 8);

  const selectStudent = s => {
    setStudentId(s.id);
    setStudentSearch(s.name);
    setShowDrop(false);
    const fs = feeStructures.find(f => f.id === s.feeStructureId);
    if (fs) {
      const next = fs.installments.find(i => !paidInstallments.has(i.no));
      if (next) setInstallmentNo(next.no);
    }
  };

  const handleSubmit = e => {
    e.preventDefault();
    addPayment({ studentId, installmentNo: Number(installmentNo), amountPaid: Number(amountPaid), date, method, remarks });
    setSuccess(true);
    setTimeout(onClose, 1600);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '20px 26px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CreditCard size={16} color="var(--yellow-hover)" /> Record Payment
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}><X size={18} /></button>
        </div>

        {success ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>✅</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#059669' }}>Payment Recorded!</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>Successfully recorded {formatCurrency(Number(amountPaid))}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: '22px 26px' }}>
            {/* Student */}
            <div style={{ marginBottom: 14, position: 'relative' }}>
              <label className="form-label">Student *</label>
              {preStudentId ? (
                <div className="form-input" style={{ color: 'var(--text-primary)' }}>{selectedStudent?.name} ({selectedStudent?.id})</div>
              ) : (
                <>
                  <div className="search-box" style={{ width: '100%' }}>
                    <Search size={14} />
                    <input value={studentSearch} onChange={e => { setStudentSearch(e.target.value); setShowDrop(true); }} onFocus={() => setShowDrop(true)} placeholder="Search student..." style={{ flex: 1 }} required={!studentId} />
                  </div>
                  {showDrop && filteredStudents.length > 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid var(--border)', borderRadius: 10, zIndex: 50, maxHeight: 200, overflowY: 'auto', marginTop: 4, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                      {filteredStudents.map(s => (
                        <div key={s.id} onClick={() => selectStudent(s)} style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'background 0.1s' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--yellow-pale)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <div>
                            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{s.name}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{s.course} · {s.id}</div>
                          </div>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.mobile}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Installment */}
            <div style={{ marginBottom: 14 }}>
              <label className="form-label">Installment *</label>
              <select value={installmentNo} onChange={e => setInstallmentNo(e.target.value)} className="form-input form-select" required>
                {structure ? structure.installments.map(i => (
                  <option key={i.no} value={i.no} disabled={paidInstallments.has(i.no)}>
                    Installment {i.no} — {i.label} — {formatCurrency(i.amount)}{paidInstallments.has(i.no) ? ' ✓ Paid' : ''}
                  </option>
                )) : [1, 2, 3].map(n => <option key={n} value={n}>Installment {n}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div><label className="form-label">Amount (₹) *</label><input type="number" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} className="form-input" placeholder="e.g. 20000" min="1" required /></div>
              <div><label className="form-label">Date *</label><input type="date" value={date} onChange={e => setDate(e.target.value)} className="form-input" required /></div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label className="form-label">Payment Method *</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {METHODS.map(m => (
                  <button key={m} type="button" onClick={() => setMethod(m)} style={{ padding: '8px 4px', borderRadius: 8, border: `1.5px solid ${method === m ? '#1C1C1C' : 'var(--border)'}`, background: method === m ? '#1C1C1C' : 'white', color: method === m ? 'white' : 'var(--text-secondary)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif', transition: 'all 0.15s' }}>{m}</button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 22 }}>
              <label className="form-label">Remarks</label>
              <input value={remarks} onChange={e => setRemarks(e.target.value)} className="form-input" placeholder="Optional notes..." />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary" disabled={!studentId}>Record Payment</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

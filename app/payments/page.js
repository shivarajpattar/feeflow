'use client';
import { useState } from 'react';
import { useData } from '@/lib/DataContext';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, Search, X } from 'lucide-react';
import PaymentFormModal from '@/components/PaymentFormModal';

const METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Card'];

export default function PaymentsPage() {
  const { payments, students, dateFilter } = useData();
  const [search, setSearch] = useState('');
  const [filterMethod, setFilterMethod] = useState('All');
  const [showModal, setShowModal] = useState(false);

  const getStudent = id => students.find(s => s.id === id);

  const filtered = payments.filter(p => {
    const student = getStudent(p.studentId);
    const q = search.toLowerCase();
    const matchSearch = !q || student?.name.toLowerCase().includes(q) || p.studentId.toLowerCase().includes(q);
    const matchMethod = filterMethod === 'All' || p.method === filterMethod;
    const matchDate = !dateFilter || p.date === dateFilter;
    return matchSearch && matchMethod && matchDate;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalCollected = payments.reduce((sum, p) => sum + p.amountPaid, 0);
  const todayStr = new Date().toISOString().split('T')[0];
  const todayPayments = payments.filter(p => p.date === todayStr);
  const todayAmount = todayPayments.reduce((sum, p) => sum + p.amountPaid, 0);

  const methodCounts = METHODS.reduce((acc, m) => {
    acc[m] = payments.filter(p => p.method === m).reduce((s, p) => s + p.amountPaid, 0);
    return acc;
  }, {});

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>Payments</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 3 }}>{payments.length} transactions recorded</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={15} /> Record Payment</button>
      </div>

      {/* Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginBottom: 22 }}>
        {[
          { label: 'Total Collected', value: formatCurrency(totalCollected), color: '#059669', bg: '#ECFDF5' },
          { label: "Today's Collection", value: formatCurrency(todayAmount), color: 'var(--yellow-hover)', bg: 'var(--yellow-light)' },
          { label: 'Total Transactions', value: payments.length, color: '#1C1C1C', bg: '#F4F4F5' },
          { label: "Today's Transactions", value: todayPayments.length, color: '#D97706', bg: '#FFFBEB' },
        ].map(card => (
          <div key={card.label} className="card" style={{ padding: '16px 20px', background: card.bg, border: 'none' }}>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 500 }}>{card.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: card.color }}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Method breakdown */}
      <div className="card" style={{ padding: '16px 22px', marginBottom: 18 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>By Payment Method</div>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {METHODS.map(m => (
            <div key={m} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{formatCurrency(methodCounts[m])}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{m}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '12px 16px', marginBottom: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-box" style={{ flex: 1, minWidth: 200 }}>
          <Search size={14} />
          <input placeholder="Search by student name or ID..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}><X size={12} /></button>}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['All', ...METHODS].map(m => (
            <button key={m} onClick={() => setFilterMethod(m)} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: filterMethod === m ? '#1C1C1C' : 'white', color: filterMethod === m ? 'white' : 'var(--text-secondary)', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif', transition: 'all 0.15s' }}>{m}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Student</th>
                <th>Installment</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Method</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No payments found</td></tr>
              ) : filtered.map(p => {
                const student = getStudent(p.studentId);
                return (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: 11.5, color: 'var(--text-muted)' }}>{p.id}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{student?.name || p.studentId}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{student?.course} · {p.studentId}</div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>Installment #{p.installmentNo}</td>
                    <td style={{ color: '#059669', fontWeight: 800, fontSize: 14 }}>{formatCurrency(p.amountPaid)}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{formatDate(p.date)}</td>
                    <td>
                      <span style={{ background: '#F4F4F5', color: 'var(--text-secondary)', padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{p.method}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{p.remarks || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && <PaymentFormModal onClose={() => setShowModal(false)} />}
    </div>
  );
}

'use client';
import { useState } from 'react';
import { useData } from '@/lib/DataContext';
import { formatCurrency, formatDate, getStudentPaidAmount, getStudentStatus } from '@/lib/utils';
import { TrendingUp, Users, AlertCircle, BarChart2, FileSpreadsheet, FileDown } from 'lucide-react';

const REPORTS = [
  { id: 'total', label: 'Total Collection', icon: TrendingUp, color: '#059669', bg: '#ECFDF5' },
  { id: 'pending', label: 'Pending Fee', icon: AlertCircle, color: '#DC2626', bg: '#FEF2F2' },
  { id: 'student', label: 'Student-wise', icon: Users, color: '#1C1C1C', bg: '#F4F4F5' },
  { id: 'monthly', label: 'Monthly', icon: BarChart2, color: 'var(--yellow-hover)', bg: 'var(--yellow-light)' },
];

export default function ReportsPage() {
  const { students, payments, feeStructures } = useData();
  const [activeReport, setActiveReport] = useState('total');

  const getReportData = () => {
    switch (activeReport) {
      case 'total':
        return payments.map(p => {
          const s = students.find(st => st.id === p.studentId);
          return { id: p.id, student: s?.name || p.studentId, course: s?.course, amount: p.amountPaid, date: p.date, method: p.method };
        }).sort((a, b) => new Date(b.date) - new Date(a.date));
      case 'pending':
        return students.map(s => {
          const paid = getStudentPaidAmount(s.id, payments);
          return { id: s.id, student: s.name, course: s.course, totalFee: s.totalFee, paid, pending: s.totalFee - paid, status: getStudentStatus(s, payments, feeStructures) };
        }).filter(r => r.pending > 0).sort((a, b) => b.pending - a.pending);
      case 'student':
        return students.map(s => {
          const paid = getStudentPaidAmount(s.id, payments);
          return { id: s.id, student: s.name, course: s.course, totalFee: s.totalFee, paid, pending: s.totalFee - paid, txCount: payments.filter(p => p.studentId === s.id).length, status: getStudentStatus(s, payments, feeStructures) };
        }).sort((a, b) => b.paid - a.paid);
      case 'monthly': {
        const map = {};
        payments.forEach(p => {
          const key = p.date?.substring(0, 7) || 'Unknown';
          if (!map[key]) map[key] = { month: key, amount: 0, count: 0 };
          map[key].amount += p.amountPaid;
          map[key].count++;
        });
        return Object.values(map).sort((a, b) => b.month.localeCompare(a.month));
      }
      default: return [];
    }
  };

  const data = getReportData();
  const total = data.reduce((s, r) => s + (r.amount || r.paid || 0), 0);

  const exportCSV = () => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(r => Object.values(r).join(',')).join('\n');
    const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `feeflow-${activeReport}.csv`; a.click();
  };

  const exportPDF = () => {
    import('jspdf').then(({ jsPDF }) => {
      import('jspdf-autotable').then(() => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text(`FeeFlow — ${REPORTS.find(r => r.id === activeReport)?.label} Report`, 14, 18);
        doc.setFontSize(10);
        doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 14, 26);
        const cols = Object.keys(data[0] || {});
        const rows = data.map(r => Object.values(r).map(v => typeof v === 'number' && v > 100 ? formatCurrency(v) : v));
        doc.autoTable({ head: [cols], body: rows, startY: 32, headStyles: { fillColor: [240, 180, 41], textColor: [28, 28, 28] } });
        doc.save(`feeflow-${activeReport}.pdf`);
      });
    });
  };

  const renderTable = () => {
    if (!data.length) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No data</div>;
    const StatusBadge = ({ status }) => <span className={`badge-${status}`}>{status}</span>;

    switch (activeReport) {
      case 'total':
        return <table className="data-table"><thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Amount</th><th>Date</th><th>Method</th></tr></thead><tbody>{data.map(r => <tr key={r.id}><td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>{r.id}</td><td style={{ fontWeight: 600 }}>{r.student}</td><td>{r.course}</td><td style={{ color: '#059669', fontWeight: 700 }}>{formatCurrency(r.amount)}</td><td style={{ fontSize: 13 }}>{formatDate(r.date)}</td><td><span style={{ background: '#F4F4F5', padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>{r.method}</span></td></tr>)}</tbody></table>;
      case 'pending':
        return <table className="data-table"><thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Total Fee</th><th>Paid</th><th>Pending</th><th>Status</th></tr></thead><tbody>{data.map(r => <tr key={r.id}><td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>{r.id}</td><td style={{ fontWeight: 600 }}>{r.student}</td><td>{r.course}</td><td>{formatCurrency(r.totalFee)}</td><td style={{ color: '#059669', fontWeight: 600 }}>{formatCurrency(r.paid)}</td><td style={{ color: '#DC2626', fontWeight: 700 }}>{formatCurrency(r.pending)}</td><td><StatusBadge status={r.status} /></td></tr>)}</tbody></table>;
      case 'student':
        return <table className="data-table"><thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Total</th><th>Paid</th><th>Pending</th><th>Tx</th><th>Status</th></tr></thead><tbody>{data.map(r => <tr key={r.id}><td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>{r.id}</td><td style={{ fontWeight: 600 }}>{r.student}</td><td>{r.course}</td><td style={{ fontWeight: 600 }}>{formatCurrency(r.totalFee)}</td><td style={{ color: '#059669', fontWeight: 600 }}>{formatCurrency(r.paid)}</td><td style={{ color: r.pending > 0 ? '#DC2626' : 'var(--text-muted)', fontWeight: 600 }}>{formatCurrency(r.pending)}</td><td style={{ color: 'var(--text-muted)' }}>{r.txCount}</td><td><StatusBadge status={r.status} /></td></tr>)}</tbody></table>;
      case 'monthly':
        return <table className="data-table"><thead><tr><th>Month</th><th>Collected</th><th>Transactions</th></tr></thead><tbody>{data.map(r => <tr key={r.month}><td style={{ fontWeight: 600 }}>{r.month}</td><td style={{ color: '#059669', fontWeight: 700, fontSize: 15 }}>{formatCurrency(r.amount)}</td><td style={{ color: 'var(--text-muted)' }}>{r.count} payments</td></tr>)}</tbody></table>;
    }
  };

  const activeR = REPORTS.find(r => r.id === activeReport);

  return (
    <div className="page-container">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>Reports</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 3 }}>Generate and export fee collection reports</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        {REPORTS.map(r => (
          <button key={r.id} onClick={() => setActiveReport(r.id)} style={{ padding: 18, borderRadius: 14, border: `1.5px solid ${activeReport === r.id ? r.color : 'var(--border-light)'}`, background: activeReport === r.id ? r.bg : 'white', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', fontFamily: 'Inter, sans-serif' }}>
            <r.icon size={18} color={r.color} style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 13, fontWeight: 700, color: activeReport === r.id ? r.color : 'var(--text-primary)' }}>{r.label}</div>
          </button>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>{activeR?.label}</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{data.length} records {activeReport !== 'monthly' && `· Total: ${formatCurrency(total)}`}</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-secondary" onClick={exportCSV} style={{ fontSize: 12, padding: '7px 14px' }}><FileSpreadsheet size={14} /> CSV</button>
            <button className="btn-yellow" onClick={exportPDF} style={{ fontSize: 12, padding: '7px 14px' }}><FileDown size={14} /> PDF</button>
          </div>
        </div>
        <div className="table-responsive">{renderTable()}</div>
      </div>
    </div>
  );
}

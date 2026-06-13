'use client';
import { useData } from '@/lib/DataContext';
import { formatCurrency, formatDate, getUpcomingInstallments, getOverdueInstallments } from '@/lib/utils';
import { AlertTriangle, Clock, CheckCircle2, Bell } from 'lucide-react';
import Link from 'next/link';

function NotifCard({ type, title, sub, amount, link }) {
  const cfg = {
    overdue: { cls: 'notif-overdue', icon: AlertTriangle, color: '#DC2626', label: 'OVERDUE' },
    upcoming: { cls: 'notif-upcoming', icon: Clock, color: '#D97706', label: 'DUE SOON' },
    payment: { cls: 'notif-payment', icon: CheckCircle2, color: '#059669', label: 'RECEIVED' },
  }[type];
  return (
    <div className={`card ${cfg.cls}`} style={{ padding: '14px 18px', marginBottom: 8, borderRadius: 12, boxShadow: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: `${cfg.color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <cfg.icon size={16} color={cfg.color} />
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: cfg.color, letterSpacing: '0.06em', marginBottom: 2 }}>{cfg.label}</div>
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>{title}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>
          </div>
        </div>
        {amount && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: cfg.color }}>{formatCurrency(amount)}</div>
            {link && <Link href={link} style={{ fontSize: 12, color: 'var(--yellow-hover)', display: 'block', marginTop: 3, textDecoration: 'none', fontWeight: 600 }}>View →</Link>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function NotificationsPage() {
  const { students, payments, feeStructures } = useData();
  const upcoming = getUpcomingInstallments(students, payments, feeStructures);
  const overdue = getOverdueInstallments(students, payments, feeStructures);
  const recentPayments = [...payments].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);

  return (
    <div className="page-container">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Bell size={22} /> Notifications
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 3 }}>{overdue.length} overdue · {upcoming.length} upcoming · {recentPayments.length} recent payments</p>
      </div>

      {/* Summary bar */}
      <div className="grid-3" style={{ marginBottom: 22 }}>
        {[
          { label: 'Overdue', val: overdue.length, color: '#DC2626', bg: '#FEF2F2' },
          { label: 'Due in 30 days', val: upcoming.length, color: '#D97706', bg: '#FFFBEB' },
          { label: 'Recent Payments', val: recentPayments.length, color: '#059669', bg: '#ECFDF5' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '14px 20px', background: s.bg, border: 'none' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 20 }}>
        {/* Overdue */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <AlertTriangle size={15} color="#DC2626" />
            <h3 style={{ fontSize: 14, fontWeight: 700 }}>Overdue Installments</h3>
            <span style={{ background: '#FEF2F2', color: '#DC2626', borderRadius: 20, padding: '2px 8px', fontSize: 12, fontWeight: 700 }}>{overdue.length}</span>
          </div>
          {overdue.length === 0 ? (
            <div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              <CheckCircle2 size={28} color="#059669" style={{ margin: '0 auto 10px', display: 'block' }} />
              All installments are on time!
            </div>
          ) : overdue.slice(0, 12).map((item, i) => (
            <NotifCard key={i} type="overdue" title={item.student.name} sub={`Installment ${item.inst.no} · ${item.daysOverdue} days overdue`} amount={item.inst.amount} link={`/students/${item.student.id}`} />
          ))}
        </div>

        {/* Upcoming + Recent */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Clock size={15} color="#D97706" />
            <h3 style={{ fontSize: 14, fontWeight: 700 }}>Due in Next 30 Days</h3>
            <span style={{ background: '#FFFBEB', color: '#D97706', borderRadius: 20, padding: '2px 8px', fontSize: 12, fontWeight: 700 }}>{upcoming.length}</span>
          </div>
          {upcoming.slice(0, 5).map((item, i) => (
            <NotifCard key={i} type="upcoming" title={item.student.name} sub={`Installment ${item.inst.no} · due in ${item.daysLeft} days`} amount={item.inst.amount} link={`/students/${item.student.id}`} />
          ))}

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '20px 0 12px' }}>
            <CheckCircle2 size={15} color="#059669" />
            <h3 style={{ fontSize: 14, fontWeight: 700 }}>Recent Payments</h3>
          </div>
          {recentPayments.map((p, i) => {
            const student = students.find(s => s.id === p.studentId);
            return <NotifCard key={i} type="payment" title={student?.name || p.studentId} sub={`Installment #${p.installmentNo} via ${p.method} · ${formatDate(p.date)}`} amount={p.amountPaid} link={`/students/${p.studentId}`} />;
          })}
        </div>
      </div>
    </div>
  );
}

'use client';
import { useData } from '@/lib/DataContext';
import { computeDashboardAnalytics, formatCurrency, formatDate, getStudentPaidAmount, getStudentStatus, getUpcomingInstallments } from '@/lib/utils';
import Link from 'next/link';
import {
  BarChart, Bar, PieChart, Pie, Cell, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { ArrowUpRight, MoreHorizontal, Users, IndianRupee, Clock, AlertCircle } from 'lucide-react';

const TOOLTIP_STYLE = {
  background: '#FFFFFF',
  border: '1px solid var(--border)',
  borderRadius: 10,
  color: 'var(--text-primary)',
  fontSize: 12,
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

function GaugeMeter({ percent }) {
  const data = [{ value: percent, fill: '#F0B429' }];
  return (
    <div style={{ position: 'relative', width: 160, height: 90 }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius={65}
          outerRadius={80}
          data={data}
          startAngle={180}
          endAngle={0}
          cx="50%"
          cy="100%"
        >
          <RadialBar 
            background={{ fill: '#F0EDE6' }} 
            dataKey="value" 
            cornerRadius={10} 
            isAnimationActive={true} 
            animationDuration={1500} 
            animationEasing="ease-out" 
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div style={{ position: 'absolute', bottom: 5, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>{percent}%</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Fee Collection</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { students, payments, feeStructures, isLoaded, dateFilter } = useData();

  const displayPayments = dateFilter ? payments.filter(p => p.date === dateFilter) : payments;
  const analytics = computeDashboardAnalytics(students, displayPayments, feeStructures);
  const upcoming = getUpcomingInstallments(students, displayPayments, feeStructures, 30).slice(0, 3);

  const collectionPercent = analytics.totalCollected + analytics.pendingAmount > 0
    ? Math.round((analytics.totalCollected / (analytics.totalCollected + analytics.pendingAmount)) * 100)
    : 0;

  const statusBarData = [
    { name: 'Paid', value: analytics.statusCounts.paid, fill: '#1C1C1C' },
    { name: 'Partial', value: analytics.statusCounts.partial, fill: '#F0B429' },
    { name: 'Overdue', value: analytics.statusCounts.overdue, fill: '#DC2626' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const recentStudents = [...students].slice(0, 5);

  return (
    <div className="page-container" style={{ background: 'var(--bg-app)', minHeight: '100%' }}>
      {/* Header with gradient */}
      <div style={{
        background: 'linear-gradient(135deg, #FEFCE8 0%, #FEF9E3 60%, var(--bg-app) 100%)',
        borderRadius: 20,
        padding: '28px 32px',
        marginBottom: 20,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        border: '1px solid #FDE68A',
      }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            {greeting}, Admin 👋
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 13 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>

          {/* Inline Stats */}
          <div style={{ display: 'flex', gap: 32, marginTop: 24, flexWrap: 'wrap' }}>
            {[
              { icon: Users, val: analytics.totalStudents, label: 'Students', color: '#1C1C1C' },
              { icon: IndianRupee, val: formatCurrency(analytics.totalCollected), label: 'Collected', color: '#059669' },
              { icon: AlertCircle, val: formatCurrency(analytics.pendingAmount), label: 'Pending', color: '#D97706' },
              { icon: Clock, val: analytics.upcomingCount, label: 'Upcoming Due', color: '#DC2626' },
            ].map(({ icon: Icon, val, label, color }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={16} color={color} />
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gauge */}
        <div style={{ textAlign: 'center' }}>
          <GaugeMeter percent={collectionPercent} />
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid-dashboard">
        {/* Left: Upcoming Schedule */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700 }}>Upcoming Due</h3>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><MoreHorizontal size={16} /></button>
          </div>

          {upcoming.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, padding: '20px 0' }}>All up to date! 🎉</div>
          ) : upcoming.map((item, i) => (
            <div key={i} className={i === 0 ? 'schedule-card' : 'schedule-card-normal'}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3, color: i === 0 ? 'var(--text-primary)' : 'var(--text-primary)' }}>
                {item.student.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                Installment #{item.inst.no} · {item.student.course}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, background: 'rgba(0,0,0,0.08)', padding: '3px 8px', borderRadius: 6, fontWeight: 600 }}>
                  Due in {item.daysLeft}d
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--yellow-hover)' }}>{formatCurrency(item.inst.amount)}</span>
              </div>
            </div>
          ))}

          <Link href="/notifications" style={{ display: 'block', textAlign: 'center', fontSize: 13, color: 'var(--yellow-hover)', marginTop: 12, fontWeight: 600, textDecoration: 'none' }}>
            View all →
          </Link>
        </div>

        {/* Middle: Monthly Chart */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700 }}>Monthly Collection</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ArrowUpRight size={14} color="#059669" />
              <span style={{ fontSize: 12, color: '#059669', fontWeight: 600 }}>+12%</span>
            </div>
          </div>
          <p style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 16 }}>
            {formatCurrency(analytics.totalCollected)}
            <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 8 }}>Total Collected</span>
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={analytics.monthlyData} barCategoryGap="40%">
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE6" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
              <Tooltip 
                contentStyle={TOOLTIP_STYLE} 
                formatter={v => [formatCurrency(v), 'Collected']} 
                cursor={{ fill: '#F0EDE6', opacity: 0.5, radius: 6 }} 
              />
              <Bar 
                dataKey="amount" 
                radius={[6, 6, 0, 0]} 
                isAnimationActive={true} 
                animationDuration={1200} 
                animationEasing="ease-out"
              >
                {analytics.monthlyData.map((_, idx) => (
                  <Cell key={idx} fill={idx === analytics.monthlyData.length - 1 ? '#1C1C1C' : '#F0B429'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Right: Status Bar Chart */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700 }}>Fee Status</h3>
            <span style={{ fontSize: 20, fontWeight: 800 }}>{analytics.totalStudents}</span>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>Total Students</p>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={false} />
              <Pie
                data={statusBarData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={65}
                paddingAngle={5}
                isAnimationActive={true} 
                animationDuration={1200} 
                animationEasing="ease-out"
                stroke="none"
              >
                {statusBarData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="grid-2" style={{ borderTop: '1px solid var(--border-light)', paddingTop: 14, marginTop: 8 }}>
            {[
              { label: 'Paid', val: analytics.statusCounts.paid, color: '#1C1C1C' },
              { label: 'Partial', val: analytics.statusCounts.partial, color: '#D97706' },
              { label: 'Overdue', val: analytics.statusCounts.overdue, color: '#DC2626' },
              { label: 'Pending', val: analytics.statusCounts.pending, color: '#A1A1AA' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom: Recent Students */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700 }}>Recent Students</h3>
          <Link href="/students" style={{ fontSize: 13, color: 'var(--yellow-hover)', fontWeight: 600, textDecoration: 'none' }}>View all →</Link>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Total Fee</th>
              <th>Paid</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentStudents.map(s => {
              const paid = getStudentPaidAmount(s.id, payments);
              const status = getStudentStatus(s, payments, feeStructures);
              return (
                <tr key={s.id}>
                  <td>
                    <Link href={`/students/${s.id}`} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#1C1C1C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white' }}>{s.name.charAt(0)}</div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</span>
                    </Link>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{s.course}</td>
                  <td style={{ fontWeight: 600, fontSize: 13 }}>{formatCurrency(s.totalFee)}</td>
                  <td style={{ color: '#059669', fontWeight: 600, fontSize: 13 }}>{formatCurrency(paid)}</td>
                  <td><span className={`badge-${status}`}><span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />{status.charAt(0).toUpperCase() + status.slice(1)}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}

'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, BookOpen, CreditCard,
  TrendingUp, Settings, Bell, Search, LogOut, GraduationCap, ChevronDown,
} from 'lucide-react';
import { useData } from '@/lib/DataContext';

const gridNav = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/students', icon: Users, label: 'Students' },
  { href: '/fee-structures', icon: BookOpen, label: 'Fee Plans' },
  { href: '/payments', icon: CreditCard, label: 'Payments' },
  { href: '/reports', icon: TrendingUp, label: 'Reports' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

const listNav = [
  { href: '/notifications', icon: Bell, label: 'Notifications' },
];

export default function Sidebar({ isMobileOpen }) {
  const pathname = usePathname();
  const { settings, students } = useData();

  return (
    <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`} style={{
      width: 220,
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      height: '100%',
    }}>
      {/* Logo */}
      <div style={{ padding: '22px 18px 16px', borderBottom: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: '#1C1C1C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <GraduationCap size={18} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>FeeFlow</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 1, lineHeight: 1.2 }}>
              {settings?.institutionName || 'Sri Renuka College'}
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '12px 14px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#F4F4F2',
          border: '1px solid var(--border-light)',
          borderRadius: 10,
          padding: '8px 12px',
        }}>
          <Search size={14} color="var(--text-muted)" />
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Search here</span>
        </div>
      </div>

      {/* Grid Nav */}
      <div style={{ padding: '4px 14px', flex: 1 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
          marginBottom: 16,
        }}>
          {gridNav.map(item => {
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={`nav-grid-item ${active ? 'active' : ''}`}>
                <item.icon size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Divider */}
        <hr className="divider" style={{ marginBottom: 12 }} />

        {/* List Nav */}
        <p className="section-heading" style={{ paddingLeft: 4, fontSize: 10 }}>Quick Access</p>
        {listNav.map(item => {
          const active = pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-list-item ${active ? 'active' : ''}`}>
              <item.icon size={15} />
              {item.label}
            </Link>
          );
        })}

        {/* Stats summary */}
        <div style={{ marginTop: 16, padding: '12px 14px', background: '#F9F8F4', borderRadius: 12, border: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Overview</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{students?.length || 50}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>Total Students</div>
          <div style={{ background: 'var(--border-light)', borderRadius: 100, height: 5, overflow: 'hidden' }}>
            <div style={{ width: '72%', height: '100%', background: 'var(--yellow)', borderRadius: 100 }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>72% Paid</span>
            <span style={{ fontSize: 11, color: 'var(--yellow-hover)', fontWeight: 600 }}>↑ 8%</span>
          </div>
        </div>
      </div>

      {/* User Footer */}
      <div style={{ padding: '14px', borderTop: '1px solid var(--border-light)' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 12px',
          borderRadius: 12,
          background: '#F4F4F2',
          cursor: 'pointer',
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: '#1C1C1C',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0,
          }}>A</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>Admin User</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Lead Manager</div>
          </div>
          <Link href="/" style={{ color: 'var(--text-muted)' }} title="Sign out">
            <LogOut size={14} />
          </Link>
        </div>
      </div>
    </aside>
  );
}

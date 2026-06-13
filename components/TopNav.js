'use client';
import { useState, useEffect, useRef } from 'react';
import { Bell, Calendar, ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { useData } from '@/lib/DataContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

const pageTitles = {
  '/dashboard': ['Home', 'Dashboard'],
  '/students': ['Home', 'Students'],
  '/fee-structures': ['Home', 'Fee Structures'],
  '/payments': ['Home', 'Payments'],
  '/reports': ['Home', 'Reports'],
  '/notifications': ['Home', 'Notifications'],
  '/settings': ['Home', 'Settings'],
};

export default function TopNav({ toggleMobileMenu }) {
  const pathname = usePathname();
  const { notifications, dateFilter, setDateFilter } = useData();
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const calRef = useRef(null);

  const crumbs = Object.entries(pageTitles).find(([k]) => pathname.startsWith(k))?.[1] || ['Home', 'Dashboard'];
  const overdueCount = notifications?.filter(n => n.type === 'overdue').length || 0;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (calRef.current && !calRef.current.contains(e.target)) {
        setShowCalendar(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const today = new Date();

  return (
    <header style={{
      height: 56,
      borderBottom: '1px solid var(--border-light)',
      background: 'rgba(255,255,255,0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 28px',
      gap: 12,
      flexShrink: 0,
      zIndex: 100,
    }}>
      {/* Mobile Hamburger */}
      <button className="hamburger-btn" onClick={toggleMobileMenu}>
        <Menu size={20} />
      </button>

      {/* Breadcrumb */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{crumbs[0]}</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>/</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{crumbs[1]}</span>
      </div>

      {/* Actions */}
      <div style={{ position: 'relative' }} ref={calRef}>
        <button 
          onClick={() => setShowCalendar(!showCalendar)}
          style={{ width: 34, height: 34, borderRadius: 10, background: showCalendar ? 'var(--yellow-light)' : 'transparent', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: showCalendar ? 'var(--yellow-hover)' : 'var(--text-muted)', transition: 'all 0.2s' }}
        >
          <Calendar size={16} />
        </button>

        {showCalendar && (
          <div style={{ position: 'absolute', top: 42, right: 0, width: 280, background: 'white', border: '1px solid var(--border-light)', borderRadius: 16, padding: 18, boxShadow: '0 8px 30px rgba(0,0,0,0.1)', zIndex: 110 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><ChevronLeft size={16} /></button>
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><ChevronRight size={16} /></button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
              {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isToday = day === today.getDate() && currentDate.getMonth() === today.getMonth() && currentDate.getFullYear() === today.getFullYear();
                const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isSelected = dateFilter === dateStr;
                return (
                  <div key={day} style={{ 
                    padding: '6px 0', 
                    fontSize: 12, 
                    fontWeight: isToday || isSelected ? 700 : 500,
                    borderRadius: 8, 
                    background: isSelected ? 'var(--yellow-primary)' : isToday ? '#1C1C1C' : 'transparent',
                    color: isSelected ? 'black' : isToday ? 'white' : 'var(--text-primary)',
                    cursor: 'pointer'
                  }}
                  onClick={() => setDateFilter(dateFilter === dateStr ? null : dateStr)}
                  onMouseEnter={e => { if(!isToday && !isSelected) e.currentTarget.style.background = 'var(--bg-app)' }}
                  onMouseLeave={e => { if(!isToday && !isSelected) e.currentTarget.style.background = 'transparent' }}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Today: <strong>{today.getDate()} {monthNames[today.getMonth()]}</strong></span>
              <button onClick={() => setCurrentDate(new Date())} style={{ background: 'none', border: 'none', color: 'var(--yellow-hover)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Go to Today</button>
            </div>
          </div>
        )}
      </div>

      <Link href="/notifications" style={{ position: 'relative', width: 34, height: 34, borderRadius: 10, background: 'transparent', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)', textDecoration: 'none' }}>
        <Bell size={16} />
        {overdueCount > 0 && (
          <span style={{ position: 'absolute', top: -3, right: -3, background: '#DC2626', color: 'white', borderRadius: '50%', width: 14, height: 14, fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{overdueCount}</span>
        )}
      </Link>

      <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#1C1C1C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white', cursor: 'pointer' }}>A</div>
    </header>
  );
}

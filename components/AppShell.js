'use client';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopNav from './TopNav';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isLogin = pathname === '/' || pathname === '/login';

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  if (isLogin) {
    return <>{children}</>;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Mobile overlay */}
      <div 
        className={`mobile-overlay ${isMobileMenuOpen ? 'mobile-open' : ''}`} 
        onClick={() => setIsMobileMenuOpen(false)}
      />
      
      <Sidebar isMobileOpen={isMobileMenuOpen} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TopNav toggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        <main style={{
          flex: 1,
          overflowY: 'auto',
          background: 'var(--bg-app)',
        }}>
          {children}
        </main>
      </div>
    </div>
  );
}

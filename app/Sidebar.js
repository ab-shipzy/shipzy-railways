'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/', label: 'Dashboard', icon: '⌂' },
  { href: '/booking', label: 'Booking', icon: '+' },
  { href: '/shipments', label: 'Shipments', icon: '☰' },
  { href: '/tracking', label: 'Tracking', icon: '◎' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
];

export default function Sidebar({ children }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [time, setTime] = useState('');

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' });

  const Nav = ({ mobile }) => (
    <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: mobile ? '12px' : '8px' }}>
      {tabs.map(t => {
        const active = path === t.href || (t.href !== '/' && path.startsWith(t.href));
        return (
          <Link key={t.href} href={t.href} onClick={() => setMobileOpen(false)} style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8,
            textDecoration: 'none', fontSize: 14, fontWeight: active ? 600 : 500,
            color: active ? '#146bff' : '#5b6b82',
            background: active ? 'rgba(20,107,255,0.08)' : 'transparent',
          }}>
            <span style={{ width: 20, textAlign: 'center', fontSize: 16 }}>{t.icon}</span>
            {(!collapsed || mobile) && <span>{t.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Desktop sidebar */}
      <aside style={{
        width: collapsed ? 64 : 220, background: '#fff', borderRight: '1px solid #e5eaf3',
        display: 'none', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh',
        transition: 'width 0.2s',
      }} className="desktop-sidebar">
        <div style={{ padding: '16px 12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #e5eaf3' }}>
          <img src="/mark.png" alt="Shipzy" style={{ width: 32, height: 32 }} />
          {!collapsed && <span style={{ fontWeight: 700, color: '#0a1b3d', fontSize: 15 }}>Shipzy</span>}
        </div>
        <Nav />
        <div style={{ marginTop: 'auto', padding: 12, borderTop: '1px solid #e5eaf3' }}>
          <button onClick={() => setCollapsed(!collapsed)} style={{
            width: '100%', padding: 8, background: '#f8fafc', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, color: '#5b6b82',
          }}>{collapsed ? '→' : '← Collapse'}</button>
        </div>
      </aside>

      {/* Mobile header */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header style={{
          background: '#fff', borderBottom: '1px solid #e5eaf3', padding: '10px 16px',
          display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 40,
        }}>
          <button onClick={() => setMobileOpen(true)} style={{
            background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', padding: 4,
          }} className="mobile-menu-btn">☰</button>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <img src="/mark.png" alt="Shipzy" style={{ width: 28, height: 28 }} />
            <span style={{ fontWeight: 600, color: '#0a1b3d', fontSize: 14 }}>Shipzy Railways</span>
          </Link>
          <div style={{ marginLeft: 'auto', fontSize: 12, color: '#5b6b82' }}>{today} {time}</div>
        </header>

        <main style={{ flex: 1, padding: 20, maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          {children}
        </main>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50 }} onClick={() => setMobileOpen(false)}>
          <aside style={{ width: 240, height: '100%', background: '#fff', paddingTop: 16 }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '0 16px 12px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #e5eaf3' }}>
              <img src="/mark.png" alt="Shipzy" style={{ width: 28, height: 28 }} />
              <span style={{ fontWeight: 700, color: '#0a1b3d' }}>Shipzy</span>
            </div>
            <Nav mobile />
          </aside>
        </div>
      )}

      <style>{`
        @media (min-width: 768px) {
          .desktop-sidebar { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>
    </div>
  );
}

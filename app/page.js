'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Dashboard() {
  const [counts, setCounts] = useState({ shipments: 0, customers: 0, warehouses: 0, vendors: 0, active: 0, boxes: 0 });
  const [arrivals, setArrivals] = useState([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/shipments').then(r => r.json()),
      fetch('/api/customers').then(r => r.json()),
      fetch('/api/warehouses').then(r => r.json()),
      fetch('/api/vendors').then(r => r.json()),
    ]).then(([shipments, customers, warehouses, vendors]) => {
      const active = shipments.filter(s => s.status !== 'cancelled').length;
      const boxes = shipments.reduce((n, s) => n + ((s.boxAWBs || []).length || 1), 0);
      setCounts({ shipments: shipments.length, customers: customers.length, warehouses: warehouses.length, vendors: vendors.length, active, boxes });

      const trainMap = {};
      shipments.filter(s => s.status !== 'cancelled').forEach(s => {
        if (!s.trainNumber) return;
        const key = s.trainNumber + '|' + (s.destEta || '');
        if (!trainMap[key]) {
          trainMap[key] = { trainNumber: s.trainNumber, trainName: s.trainName || '', destCode: s.destCode || '', destEta: s.destEta, boxes: 0, count: 0 };
        }
        trainMap[key].boxes += (s.boxAWBs || []).length || 1;
        trainMap[key].count += 1;
      });
      const sorted = Object.values(trainMap).sort((a, b) => new Date(a.destEta || 0) - new Date(b.destEta || 0));
      setArrivals(sorted);
    });
  }, []);

  const cards = [
    { label: 'Active Shipments', value: counts.active, color: '#146bff' },
    { label: 'Total Boxes', value: counts.boxes, color: '#10b981' },
    { label: 'Customers', value: counts.customers, color: '#8b5cf6' },
    { label: 'Vendors', value: counts.vendors, color: '#f59e0b' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0a1b3d', margin: 0 }}>Dashboard</h1>
        <Link href="/booking" style={{ background: '#146bff', color: '#fff', padding: '8px 16px', borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>+ New Booking</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        {cards.map(c => (
          <div key={c.label} style={{ background: '#fff', border: '1px solid #e5eaf3', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 12, color: '#5b6b82', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5eaf3', borderRadius: 12, padding: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: '#0a1b3d', margin: '0 0 12px' }}>Upcoming Arrivals</h2>
        {arrivals.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13 }}>No trains with arrival times yet.</p>}
        {arrivals.map((a, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div>
              <div style={{ fontWeight: 600, color: '#0a1b3d', fontSize: 14 }}>{a.trainNumber} {a.trainName}</div>
              <div style={{ fontSize: 12, color: '#5b6b82' }}>{a.destCode || '—'} · {a.destEta ? new Date(a.destEta).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'No ETA'}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 600, color: '#146bff', fontSize: 14 }}>{a.boxes} boxes</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>{a.count} shipments</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

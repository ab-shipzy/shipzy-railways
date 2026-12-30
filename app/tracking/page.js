'use client';

import { useState } from 'react';

export default function TrackingPage() {
  const [awb, setAwb] = useState('');
  const [loading, setLoading] = useState(false);
  const [shipment, setShipment] = useState(null);
  const [live, setLive] = useState(null);
  const [error, setError] = useState('');

  const track = async () => {
    if (!awb.trim()) return;
    setLoading(true);
    setError('');
    setShipment(null);
    setLive(null);

    try {
      const res = await fetch('/api/shipments');
      const shipments = await res.json();
      const q = awb.trim().toLowerCase();
      const found = shipments.find(s =>
        s.masterAWB?.toLowerCase() === q ||
        (s.boxAWBs || []).some(b => b.toLowerCase() === q)
      );
      if (!found) {
        setError('No shipment found for this AWB');
        setLoading(false);
        return;
      }
      setShipment(found);

      if (found.trainNumber) {
        const tr = await fetch(`/api/trains/${found.trainNumber}?date=${found.trainDate || ''}`);
        const td = await tr.json();
        setLive(td.data || td);
      }
    } catch (e) {
      setError(e.message || 'Failed to track');
    }
    setLoading(false);
  };

  const progress = live?.progress_percent || 0;
  const delay = live?.delay_minutes || 0;
  const eta = live?.eta_destination_at || live?.destEta || '';
  const remaining = eta ? Math.max(0, Math.round((new Date(eta) - new Date()) / 60000)) : null;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0a1b3d', marginBottom: 16 }}>Track Shipment</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input
          value={awb}
          onChange={e => setAwb(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && track()}
          placeholder="Enter Master AWB or Box AWB"
          style={{ flex: 1, border: '1px solid #e5eaf3', borderRadius: 8, padding: '10px 14px', fontSize: 14 }}
        />
        <button onClick={track} disabled={loading} style={{
          background: '#146bff', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 600, cursor: 'pointer',
        }}>{loading ? '...' : 'Track'}</button>
      </div>

      {error && <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8, fontSize: 13 }}>{error}</div>}

      {shipment && (
        <div style={{ background: '#fff', border: '1px solid #e5eaf3', borderRadius: 12, padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: '#5b6b82' }}>Master AWB</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#0a1b3d' }}>{shipment.masterAWB}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: '#5b6b82' }}>Train</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{shipment.trainNumber || '—'} {shipment.trainName || ''}</div>
            </div>
          </div>

          {live && !live.error && (
            <>
              <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#5b6b82' }}>
                <span>{live.originCode || live.stations?.[0]?.station_code || 'Origin'}</span>
                <span>{live.destCode || (live.stations && live.stations[live.stations.length-1]?.station_code) || 'Destination'}</span>
              </div>

              <div style={{ position: 'relative', height: 8, background: '#e5eaf3', borderRadius: 4, marginBottom: 16 }}>
                <div style={{
                  width: progress + '%', height: '100%', background: delay > 15 ? '#f59e0b' : '#10b981', borderRadius: 4,
                  transition: 'width 0.6s ease',
                }} />
                <div style={{
                  position: 'absolute', left: progress + '%', top: -6, width: 20, height: 20, borderRadius: '50%',
                  background: '#146bff', border: '3px solid #fff', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  transform: 'translateX(-50%)', transition: 'left 0.6s ease',
                }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                <div>
                  <div style={{ color: '#5b6b82', fontSize: 11 }}>Status</div>
                  <div style={{ fontWeight: 600, color: delay > 15 ? '#b45309' : '#059669' }}>{live.status_text || live.status || '—'}</div>
                </div>
                <div>
                  <div style={{ color: '#5b6b82', fontSize: 11 }}>Current Position</div>
                  <div style={{ fontWeight: 600 }}>{live.current_station_name || '—'} ({live.current_station_code || ''})</div>
                </div>
                <div>
                  <div style={{ color: '#5b6b82', fontSize: 11 }}>Delay</div>
                  <div style={{ fontWeight: 600 }}>{delay} min</div>
                </div>
                <div>
                  <div style={{ color: '#5b6b82', fontSize: 11 }}>ETA</div>
                  <div style={{ fontWeight: 600 }}>{eta ? new Date(eta).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}</div>
                </div>
                {remaining != null && (
                  <div style={{ gridColumn: '1 / -1', marginTop: 8, padding: 12, background: '#f0f9ff', borderRadius: 8, textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: '#0369a1' }}>Estimated remaining time</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#0369a1' }}>
                      {remaining > 60 ? Math.floor(remaining / 60) + 'h ' + (remaining % 60) + 'm' : remaining + 'm'}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {live?.error && <div style={{ color: '#dc2626', fontSize: 13 }}>{live.message || 'Could not fetch train status'}</div>}
          {!shipment.trainNumber && <div style={{ color: '#94a3b8', fontSize: 13 }}>No train assigned to this shipment yet.</div>}
        </div>
      )}
    </div>
  );
}

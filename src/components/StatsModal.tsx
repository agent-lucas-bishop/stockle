import type { Stats } from '../utils/game';

interface Props {
  stats: Stats;
  onClose: () => void;
}

export default function StatsModal({ stats, onClose }: Props) {
  const winPct = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const maxDist = Math.max(...stats.distribution, 1);

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 100,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-panel)', border: '1px solid var(--border)', borderRadius: '8px',
        padding: '24px', maxWidth: '360px', width: '90%',
      }}>
        <h2 style={{ color: 'var(--green)', fontSize: '16px', marginBottom: '16px', textAlign: 'center' }}>
          ── STATISTICS ──
        </h2>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '20px' }}>
          {[
            { val: stats.played, label: 'Played' },
            { val: winPct, label: 'Win %' },
            { val: stats.streak, label: 'Streak' },
            { val: stats.maxStreak, label: 'Max' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', color: 'var(--amber)', fontWeight: 700 }}>{s.val}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-dim)' }}>{s.label}</div>
            </div>
          ))}
        </div>
        <h3 style={{ color: 'var(--text-dim)', fontSize: '11px', marginBottom: '8px', textTransform: 'uppercase' }}>
          Guess Distribution
        </h3>
        {stats.distribution.map((count, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ color: 'var(--text-dim)', fontSize: '12px', minWidth: '12px' }}>{i + 1}</span>
            <div style={{
              height: '18px', borderRadius: '2px',
              background: count > 0 ? 'var(--green)' : 'var(--border)',
              width: `${Math.max((count / maxDist) * 100, 5)}%`,
              display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '6px',
            }}>
              <span style={{ fontSize: '10px', color: 'var(--bg)', fontWeight: 700 }}>{count}</span>
            </div>
          </div>
        ))}
        <button onClick={onClose} style={{
          marginTop: '16px', width: '100%', padding: '10px', background: 'var(--bg-input)',
          border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text)',
          fontFamily: 'inherit', fontSize: '12px', cursor: 'pointer',
        }}>CLOSE</button>
      </div>
    </div>
  );
}

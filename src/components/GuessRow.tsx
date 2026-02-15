import type { GuessResult } from '../utils/game';

interface Props {
  result: GuessResult;
  index: number;
}

function Cell({ label, value, status }: { label: string; value: string; status: 'correct' | 'wrong' | 'higher' | 'lower' }) {
  const bgMap = { correct: 'rgba(0,255,65,0.15)', wrong: 'rgba(255,51,51,0.1)', higher: 'rgba(255,176,0,0.1)', lower: 'rgba(255,176,0,0.1)' };
  const borderMap = { correct: 'var(--correct)', wrong: 'var(--wrong)', higher: 'var(--higher)', lower: 'var(--lower)' };
  const iconMap = { correct: '✓', wrong: '✗', higher: '↑', lower: '↓' };
  const colorMap = { correct: 'var(--correct)', wrong: 'var(--wrong)', higher: 'var(--higher)', lower: 'var(--lower)' };

  return (
    <div style={{
      background: bgMap[status], border: `1px solid ${borderMap[status]}`,
      borderRadius: '4px', padding: '6px 8px', minWidth: '80px', textAlign: 'center',
      flex: '1 1 0',
    }}>
      <div style={{ fontSize: '9px', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '2px' }}>{label}</div>
      <div style={{ fontSize: '12px', color: colorMap[status], fontWeight: 500 }}>
        {value} {iconMap[status]}
      </div>
    </div>
  );
}

export default function GuessRow({ result, index }: Props) {
  return (
    <div style={{ animation: 'slideIn 0.3s ease', marginBottom: '8px' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px',
        padding: '8px 12px', background: result.isCorrect ? 'rgba(0,255,65,0.1)' : 'var(--bg-panel)',
        border: `1px solid ${result.isCorrect ? 'var(--correct)' : 'var(--border)'}`,
        borderRadius: '4px',
      }}>
        <span style={{ color: 'var(--text-dim)', fontSize: '11px', minWidth: '16px' }}>#{index + 1}</span>
        <span style={{ color: 'var(--amber)', fontSize: '12px', minWidth: '50px' }}>{result.guess.ticker}</span>
        <span style={{ color: result.isCorrect ? 'var(--correct)' : 'var(--text)', fontSize: '13px', flex: 1 }}>
          {result.guess.name}
        </span>
        {result.isCorrect && <span style={{ color: 'var(--correct)', fontSize: '16px' }}>✓</span>}
      </div>
      {!result.isCorrect && (
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          <Cell label="Sector" value={result.guess.sector.split(' ')[0]} status={result.sector} />
          <Cell label="Mkt Cap" value={`$${result.guess.marketCapB}B`} status={result.marketCap} />
          <Cell label="Founded" value={`${result.guess.foundedYear}`} status={result.foundedYear} />
          <Cell label="HQ" value={result.guess.hqCountry} status={result.hqCountry} />
          <Cell label="Employees" value={`${result.guess.employeesK}K`} status={result.employeeRange} />
        </div>
      )}
    </div>
  );
}

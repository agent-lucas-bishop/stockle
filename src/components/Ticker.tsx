import { useState } from 'react';
import { uniqueCompanies } from '../data/companies';

const tickerItems = uniqueCompanies.slice(0, 40).map(c => ({
  ticker: c.ticker,
  change: (Math.random() * 10 - 3).toFixed(2),
}));

export default function Ticker() {
  const [items] = useState(tickerItems);
  const content = items.map(i => {
    const up = parseFloat(i.change) >= 0;
    return `${i.ticker} ${up ? '▲' : '▼'}${Math.abs(parseFloat(i.change)).toFixed(2)}%`;
  }).join('    ');

  return (
    <div style={{
      background: '#0d1112',
      borderBottom: '1px solid var(--border)',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      fontSize: '11px',
      height: '28px',
      lineHeight: '28px',
      position: 'relative',
    }}>
      <div style={{
        display: 'inline-block',
        animation: 'ticker 60s linear infinite',
        paddingLeft: '100%',
      }}>
        <span>{content}</span>
        <span style={{ marginLeft: '100px' }}>{content}</span>
      </div>
      <style>{`
        div > div > span { 
          color: var(--text-dim);
          letter-spacing: 0.5px;
        }
      `}</style>
    </div>
  );
}

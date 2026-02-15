import { useState, useRef, useEffect } from 'react';
import type { Company } from '../data/companies';
import { uniqueCompanies } from '../data/companies';

interface Props {
  onGuess: (company: Company) => void;
  disabled: boolean;
  guessedTickers: Set<string>;
}

export default function SearchInput({ onGuess, disabled, guessedTickers }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Company[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const q = query.toLowerCase();
    const filtered = uniqueCompanies
      .filter(c => !guessedTickers.has(c.ticker))
      .filter(c => c.name.toLowerCase().includes(q) || c.ticker.toLowerCase().includes(q))
      .slice(0, 8);
    setResults(filtered);
    setSelectedIdx(0);
    setShowResults(true);
  }, [query, guessedTickers]);

  function submit(company: Company) {
    onGuess(company);
    setQuery('');
    setResults([]);
    setShowResults(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && results.length > 0) { e.preventDefault(); submit(results[selectedIdx]); }
    else if (e.key === 'Escape') { setShowResults(false); }
  }

  return (
    <div style={{ position: 'relative', maxWidth: '500px', margin: '0 auto', width: '100%' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: 'var(--bg-input)', border: '1px solid var(--border)',
        borderRadius: '4px', padding: '10px 14px',
        opacity: disabled ? 0.5 : 1,
      }}>
        <span style={{ color: 'var(--green)', fontWeight: 700 }}>{'>'}</span>
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setShowResults(true)}
          onBlur={() => setTimeout(() => setShowResults(false), 200)}
          disabled={disabled}
          placeholder={disabled ? 'Game over' : 'Search company or ticker...'}
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: 'var(--green)', fontFamily: 'inherit', fontSize: '14px',
          }}
        />
        <span className="cursor-blink" style={{ color: 'var(--green)', fontWeight: 700 }}>█</span>
      </div>

      {showResults && results.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
          background: 'var(--bg-panel)', border: '1px solid var(--border)',
          borderTop: 'none', borderRadius: '0 0 4px 4px', maxHeight: '280px', overflow: 'auto',
        }}>
          {results.map((c, i) => (
            <div
              key={c.ticker}
              onMouseDown={() => submit(c)}
              onMouseEnter={() => setSelectedIdx(i)}
              style={{
                padding: '10px 14px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between',
                background: i === selectedIdx ? 'var(--green-bg)' : 'transparent',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <span style={{ color: 'var(--text)' }}>{c.name}</span>
              <span style={{ color: 'var(--amber)', fontSize: '12px' }}>{c.ticker}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

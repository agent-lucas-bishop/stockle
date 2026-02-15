import { useState, useEffect } from 'react';
import type { Company } from './data/companies';
import {
  getDailyCompany, getTodayDateString, evaluateGuess, getProgressiveClue,
  loadGame, saveGame, loadStats, saveStats, generateShareText,
} from './utils/game';
import type { GameState, Stats } from './utils/game';
import Ticker from './components/Ticker';
import SearchInput from './components/SearchInput';
import GuessRow from './components/GuessRow';
import StatsModal from './components/StatsModal';

const MAX_GUESSES = 6;

export default function App() {
  const [target] = useState(() => getDailyCompany());
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = loadGame();
    return saved || { date: getTodayDateString(), guesses: [], status: 'playing', clues: [] };
  });
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [showStats, setShowStats] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => { saveGame(gameState); }, [gameState]);
  useEffect(() => { saveStats(stats); }, [stats]);

  function handleGuess(company: Company) {
    if (gameState.status !== 'playing') return;

    const result = evaluateGuess(company, target);
    const newGuesses = [...gameState.guesses, result];
    const newClues = [...gameState.clues];
    
    // Add progressive clue for next guess
    const clue = getProgressiveClue(newGuesses.length, target);
    if (clue) newClues.push(clue);

    let newStatus: GameState['status'] = 'playing';
    if (result.isCorrect) {
      newStatus = 'won';
      setStats(prev => {
        const ns = { ...prev, played: prev.played + 1, won: prev.won + 1, streak: prev.streak + 1, maxStreak: Math.max(prev.maxStreak, prev.streak + 1), distribution: [...prev.distribution] };
        ns.distribution[newGuesses.length - 1]++;
        return ns;
      });
    } else if (newGuesses.length >= MAX_GUESSES) {
      newStatus = 'lost';
      setStats(prev => ({ ...prev, played: prev.played + 1, streak: 0 }));
    }

    setGameState({ ...gameState, guesses: newGuesses, status: newStatus, clues: newClues });
  }

  const guessedTickers = new Set(gameState.guesses.map(g => g.guess.ticker));

  function handleShare() {
    const text = generateShareText(gameState);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <>
      <Ticker />
      
      {/* Header */}
      <header style={{
        padding: '16px 20px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '20px' }}>📈</span>
          <div>
            <h1 style={{ color: 'var(--green)', fontSize: '18px', fontWeight: 700, letterSpacing: '3px' }}>
              STOCKLE
            </h1>
            <div style={{ fontSize: '10px', color: 'var(--text-dim)' }}>DAILY STOCK CHALLENGE</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setShowHelp(true)} style={{
            background: 'none', border: '1px solid var(--border)', borderRadius: '4px',
            color: 'var(--text-dim)', padding: '6px 10px', fontFamily: 'inherit', fontSize: '12px', cursor: 'pointer',
          }}>?</button>
          <button onClick={() => setShowStats(true)} style={{
            background: 'none', border: '1px solid var(--border)', borderRadius: '4px',
            color: 'var(--text-dim)', padding: '6px 10px', fontFamily: 'inherit', fontSize: '12px', cursor: 'pointer',
          }}>STATS</button>
        </div>
      </header>

      {/* Main */}
      <main style={{ flex: 1, padding: '20px', maxWidth: '600px', margin: '0 auto', width: '100%' }}>
        {/* Guess counter */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <span style={{ color: 'var(--text-dim)', fontSize: '11px' }}>
            GUESSES: {gameState.guesses.length}/{MAX_GUESSES}
          </span>
          <span style={{ color: 'var(--text-dim)', fontSize: '11px', marginLeft: '20px' }}>
            STREAK: {stats.streak}🔥
          </span>
        </div>

        {/* Search */}
        <div style={{ marginBottom: '20px' }}>
          <SearchInput
            onGuess={handleGuess}
            disabled={gameState.status !== 'playing'}
            guessedTickers={guessedTickers}
          />
        </div>

        {/* Progressive clues */}
        {gameState.clues.length > 0 && (
          <div style={{
            marginBottom: '16px', padding: '10px 14px',
            background: 'rgba(255,176,0,0.05)', border: '1px solid rgba(255,176,0,0.2)',
            borderRadius: '4px',
          }}>
            <div style={{ fontSize: '10px', color: 'var(--amber)', marginBottom: '4px', textTransform: 'uppercase' }}>
              Clues Revealed
            </div>
            {gameState.clues.map((c, i) => (
              <div key={i} style={{ fontSize: '12px', color: 'var(--amber-dim)', marginTop: '2px' }}>
                › {c}
              </div>
            ))}
          </div>
        )}

        {/* Guesses */}
        <div>
          {gameState.guesses.map((r, i) => (
            <GuessRow key={i} result={r} index={i} />
          ))}
        </div>

        {/* Game over */}
        {gameState.status !== 'playing' && (
          <div style={{
            marginTop: '20px', padding: '16px', textAlign: 'center',
            background: gameState.status === 'won' ? 'rgba(0,255,65,0.08)' : 'rgba(255,51,51,0.08)',
            border: `1px solid ${gameState.status === 'won' ? 'var(--correct)' : 'var(--wrong)'}`,
            borderRadius: '8px', animation: 'slideIn 0.5s ease',
          }}>
            {gameState.status === 'won' ? (
              <div style={{ color: 'var(--correct)', fontSize: '14px' }}>
                ✓ CORRECT — {target.name} ({target.ticker})
              </div>
            ) : (
              <div>
                <div style={{ color: 'var(--wrong)', fontSize: '14px', marginBottom: '4px' }}>
                  GAME OVER
                </div>
                <div style={{ color: 'var(--amber)', fontSize: '13px' }}>
                  The answer was {target.name} ({target.ticker})
                </div>
              </div>
            )}
            <button onClick={handleShare} style={{
              marginTop: '12px', padding: '8px 20px',
              background: 'var(--green)', color: 'var(--bg)', border: 'none', borderRadius: '4px',
              fontFamily: 'inherit', fontSize: '12px', fontWeight: 700, cursor: 'pointer',
            }}>
              {copied ? 'COPIED!' : 'SHARE RESULTS'}
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{
        padding: '12px', textAlign: 'center', borderTop: '1px solid var(--border)',
        fontSize: '10px', color: 'var(--text-dim)',
      }}>
        STOCKLE — A new company every day at midnight
      </footer>

      {/* Modals */}
      {showStats && <StatsModal stats={stats} onClose={() => setShowStats(false)} />}
      
      {showHelp && (
        <div onClick={() => setShowHelp(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'var(--bg-panel)', border: '1px solid var(--border)', borderRadius: '8px',
            padding: '24px', maxWidth: '400px', width: '90%',
          }}>
            <h2 style={{ color: 'var(--green)', fontSize: '16px', marginBottom: '16px', textAlign: 'center' }}>
              ── HOW TO PLAY ──
            </h2>
            <div style={{ fontSize: '12px', color: 'var(--text)', lineHeight: 1.8 }}>
              <p>Guess the mystery publicly traded company in 6 tries.</p>
              <p style={{ marginTop: '12px' }}>After each guess, feedback shows:</p>
              <p style={{ color: 'var(--correct)' }}>🟩 ✓ = Correct match</p>
              <p style={{ color: 'var(--wrong)' }}>🟥 ✗ = Wrong</p>
              <p style={{ color: 'var(--amber)' }}>⬆ = Target is higher / ⬇ = Target is lower</p>
              <p style={{ marginTop: '12px' }}>Dimensions: Sector, Market Cap, Founded Year, HQ Country, Employee Count</p>
              <p style={{ marginTop: '12px', color: 'var(--amber)' }}>Progressive clues unlock with each guess!</p>
            </div>
            <button onClick={() => setShowHelp(false)} style={{
              marginTop: '16px', width: '100%', padding: '10px',
              background: 'var(--green)', color: 'var(--bg)', border: 'none', borderRadius: '4px',
              fontFamily: 'inherit', fontSize: '12px', fontWeight: 700, cursor: 'pointer',
            }}>GOT IT</button>
          </div>
        </div>
      )}
    </>
  );
}

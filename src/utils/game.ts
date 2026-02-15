import type { Company } from '../data/companies';
import { uniqueCompanies } from '../data/companies';

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function dateSeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getDailyCompany(dateStr?: string): Company {
  const ds = dateStr || getTodayDateString();
  const seed = dateSeed(ds);
  const idx = Math.floor(seededRandom(seed) * uniqueCompanies.length);
  return uniqueCompanies[idx];
}

export function getMarketCapRange(b: number): string {
  if (b >= 1000) return 'Mega ($1T+)';
  if (b >= 200) return 'Mega ($200B+)';
  if (b >= 50) return 'Large ($50-200B)';
  if (b >= 10) return 'Mid ($10-50B)';
  return 'Small (<$10B)';
}

export function getEmployeeRange(k: number): string {
  if (k >= 500) return '500K+';
  if (k >= 100) return '100-500K';
  if (k >= 50) return '50-100K';
  if (k >= 10) return '10-50K';
  return '<10K';
}

export function getFoundedDecade(year: number): string {
  const decade = Math.floor(year / 10) * 10;
  return `${decade}s`;
}

export type Comparison = 'correct' | 'higher' | 'lower';
export type Match = 'correct' | 'wrong';

export interface GuessResult {
  guess: Company;
  sector: Match;
  marketCap: Comparison;
  marketCapRange: Match;
  foundedYear: Comparison;
  foundedDecade: Match;
  hqCountry: Match;
  employeeRange: Match;
  isCorrect: boolean;
}

export function evaluateGuess(guess: Company, target: Company): GuessResult {
  return {
    guess,
    sector: guess.sector === target.sector ? 'correct' : 'wrong',
    marketCap: guess.marketCapB === target.marketCapB ? 'correct' : guess.marketCapB < target.marketCapB ? 'higher' : 'lower',
    marketCapRange: getMarketCapRange(guess.marketCapB) === getMarketCapRange(target.marketCapB) ? 'correct' : 'wrong',
    foundedYear: guess.foundedYear === target.foundedYear ? 'correct' : guess.foundedYear > target.foundedYear ? 'lower' : 'higher',
    foundedDecade: getFoundedDecade(guess.foundedYear) === getFoundedDecade(target.foundedYear) ? 'correct' : 'wrong',
    hqCountry: guess.hqCountry === target.hqCountry ? 'correct' : 'wrong',
    employeeRange: getEmployeeRange(guess.employeesK) === getEmployeeRange(target.employeesK) ? 'correct' : 'wrong',
    isCorrect: guess.ticker === target.ticker,
  };
}

export function getProgressiveClue(guessNumber: number, target: Company): string | null {
  switch (guessNumber) {
    case 1: return `Sector: ${target.sector}`;
    case 2: return `Market Cap: ${getMarketCapRange(target.marketCapB)}`;
    case 3: return `Founded: ${getFoundedDecade(target.foundedYear)}`;
    case 4: return `HQ: ${target.hqCountry}`;
    case 5: return `Hint: "${target.hint}"`;
    default: return null;
  }
}

export interface GameState {
  date: string;
  guesses: GuessResult[];
  status: 'playing' | 'won' | 'lost';
  clues: string[];
}

export interface Stats {
  played: number;
  won: number;
  streak: number;
  maxStreak: number;
  distribution: number[];
}

const GAME_KEY = 'stockle-game';
const STATS_KEY = 'stockle-stats';

export function loadGame(): GameState | null {
  const raw = localStorage.getItem(GAME_KEY);
  if (!raw) return null;
  const state = JSON.parse(raw) as GameState;
  if (state.date !== getTodayDateString()) return null;
  return state;
}

export function saveGame(state: GameState): void {
  localStorage.setItem(GAME_KEY, JSON.stringify(state));
}

export function loadStats(): Stats {
  const raw = localStorage.getItem(STATS_KEY);
  if (!raw) return { played: 0, won: 0, streak: 0, maxStreak: 0, distribution: [0, 0, 0, 0, 0, 0] };
  return JSON.parse(raw);
}

export function saveStats(stats: Stats): void {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function generateShareText(state: GameState): string {
  const score = state.status === 'won' ? `${state.guesses.length}/6` : 'X/6';
  const lines = state.guesses.map(g => {
    const s = g.sector === 'correct' ? '🟩' : '🟥';
    const mc = g.marketCap === 'correct' ? '🟩' : g.marketCap === 'higher' ? '⬆️' : '⬇️';
    const fy = g.foundedYear === 'correct' ? '🟩' : g.foundedYear === 'higher' ? '⬆️' : '⬇️';
    const hq = g.hqCountry === 'correct' ? '🟩' : '🟥';
    const emp = g.employeeRange === 'correct' ? '🟩' : '🟥';
    return `${s}${mc}${fy}${hq}${emp}`;
  });
  return `📈 Stockle ${state.date} ${score}\n\n${lines.join('\n')}\n\nhttps://stockle.vercel.app`;
}

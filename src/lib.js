import { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from './firebase';
export const peso = (n) => '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const round = (n) => Math.round(n * 100) / 100;
export const today = () => new Date().toLocaleDateString('en-CA');
export function useList(path) {
  const [state, set] = useState({ list: [], error: '' });
  useEffect(() => onValue(ref(db, path),
    (s) => set({ list: Object.entries(s.val() || {}).map(([id, v]) => ({ id, ...v })), error: '' }),
    () => set({ list: [], error: 'Cannot load data. Check your Firebase database rules and your user role.' })), [path]);
  return state;
}

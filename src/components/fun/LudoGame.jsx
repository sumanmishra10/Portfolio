import React, { useCallback, useEffect, useState } from 'react';
import { Dices, RotateCcw } from 'lucide-react';

const PATH = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7],
  [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14],
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7],
  [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0],
  [6, 0],
];

const SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const START_OWNER = { 0: 'r', 13: 'g', 26: 'y', 39: 'b' };
const GOAL = 56; // 51 ring steps (0..50) + 6 home column cells (51..56)

const P = {
  r: {
    label: 'You',
    color: '#ef4444',
    start: 0,
    home: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
    yard: [[1.7, 1.7], [1.7, 4.0], [4.0, 1.7], [4.0, 4.0]],
  },
  g: {
    label: 'Computer',
    color: '#22c55e',
    start: 13,
    home: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
    yard: [[1.7, 10.3], [1.7, 13.0], [4.0, 10.3], [4.0, 13.0]],
  },
  y: { label: 'Yellow', color: '#f59e0b', start: 26, home: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]], yard: [] },
  b: { label: 'Blue', color: '#3b82f6', start: 39, home: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]], yard: [] },
};

const RING_AT = {};
PATH.forEach(([r, c], i) => {
  RING_AT[`${r}-${c}`] = i;
});

const HOME_AT = {};
Object.entries(P).forEach(([key, p]) => {
  p.home.forEach(([r, c]) => {
    HOME_AT[`${r}-${c}`] = key;
  });
});

const DICE_DOTS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const ringIndex = (who, pos) => (P[who].start + pos) % 52;

const coordOf = (who, pos, tokenIdx) => {
  const p = P[who];
  if (pos < 0) return p.yard[tokenIdx];
  if (pos <= 50) return PATH[(p.start + pos) % 52];
  return p.home[pos - 51];
};

const validMoves = (tokens, dice) => {
  const list = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const pos = tokens[i];
    if (pos < 0) {
      if (dice === 6) list.push(i);
    } else if (pos + dice <= GOAL) {
      list.push(i);
    }
  }
  return list;
};

const initialState = () => ({
  tokens: { r: [-1, -1, -1, -1], g: [-1, -1, -1, -1] },
  turn: 'r',
  dice: null,
  phase: 'roll',
  winner: null,
  msg: 'Your turn. Roll the dice.',
});

const DiceFace = ({ value }) => {
  const on = DICE_DOTS[value] || [];
  return (
    <div className="dice" aria-label={value ? `Dice shows ${value}` : 'Dice not rolled'}>
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} className={on.includes(i) ? 'on' : ''} />
      ))}
    </div>
  );
};

const LudoGame = () => {
  const [st, setSt] = useState(initialState);

  const roll = useCallback((who) => {
    setSt((prev) => {
      if (prev.winner || prev.phase !== 'roll' || prev.turn !== who) return prev;
      const dice = 1 + Math.floor(Math.random() * 6);
      const valid = validMoves(prev.tokens[who], dice);
      if (!valid.length) {
        const nextTurn = who === 'r' ? 'g' : 'r';
        return {
          ...prev,
          dice,
          turn: nextTurn,
          phase: 'roll',
          msg: `${who === 'r' ? 'You' : 'Computer'} rolled ${dice}. No move. ${nextTurn === 'r' ? 'Your turn.' : 'Computer turn.'}`,
        };
      }
      return {
        ...prev,
        dice,
        phase: 'pick',
        msg: who === 'r' ? `You rolled ${dice}. Tap a glowing token to move it.` : `Computer rolled ${dice}.`,
      };
    });
  }, []);

  const doMove = useCallback((who, tokenIdx) => {
    setSt((prev) => {
      if (prev.winner || prev.phase !== 'pick' || prev.turn !== who || prev.dice == null) return prev;
      const dice = prev.dice;
      const tokens = [...prev.tokens[who]];
      const pos = tokens[tokenIdx];
      if (pos < 0 && dice !== 6) return prev;
      const np = pos < 0 ? 0 : pos + dice;
      if (np > GOAL) return prev;
      tokens[tokenIdx] = np;

      const nextTokens = { ...prev.tokens, [who]: tokens };
      let captured = false;

      if (np <= 50) {
        const cell = ringIndex(who, np);
        if (!SAFE.has(cell)) {
          const oppKey = who === 'r' ? 'g' : 'r';
          const opp = [...prev.tokens[oppKey]];
          for (let i = 0; i < opp.length; i += 1) {
            const o = opp[i];
            if (o >= 0 && o <= 50 && ringIndex(oppKey, o) === cell) {
              opp[i] = -1;
              captured = true;
            }
          }
          if (captured) nextTokens[oppKey] = opp;
        }
      }

      const won = tokens.every((p) => p === GOAL);
      const reachedHome = np === GOAL;

      if (won) {
        return {
          ...prev,
          tokens: nextTokens,
          dice,
          phase: 'over',
          winner: who,
          msg: who === 'r' ? 'You win! All 4 tokens are home.' : 'Computer wins. Press Play again for a new game.',
        };
      }

      const extra = dice === 6 || captured || reachedHome;
      if (extra) {
        const parts = [];
        if (captured) parts.push('captured a token');
        else if (reachedHome) parts.push('sent a token home');
        else parts.push('rolled 6');
        return {
          ...prev,
          tokens: nextTokens,
          dice,
          phase: 'roll',
          msg: `${who === 'r' ? 'You' : 'Computer'} ${parts.join(' and ')}. ${who === 'r' ? 'Roll again.' : 'Rolls again.'}`,
        };
      }

      const nextTurn = who === 'r' ? 'g' : 'r';
      return {
        ...prev,
        tokens: nextTokens,
        dice,
        turn: nextTurn,
        phase: 'roll',
        msg: nextTurn === 'r' ? 'Your turn. Roll the dice.' : 'Computer turn.',
      };
    });
  }, []);

  // computer turn
  useEffect(() => {
    if (st.winner || st.turn !== 'g') return undefined;
    if (st.phase === 'roll') {
      const t = window.setTimeout(() => roll('g'), 700);
      return () => window.clearTimeout(t);
    }
    if (st.phase === 'pick') {
      const t = window.setTimeout(() => {
        const valid = validMoves(st.tokens.g, st.dice);
        if (!valid.length) return;
        let best = valid[0];
        let bestScore = -Infinity;
        for (const ti of valid) {
          const pos = st.tokens.g[ti];
          const np = pos < 0 ? 0 : pos + st.dice;
          let score = np * 0.4 + Math.random() * 4;
          if (pos < 0) score += 55;
          if (np === GOAL) score += 130;
          if (np <= 50 && !SAFE.has(ringIndex('g', np))) {
            const cell = ringIndex('g', np);
            for (let i = 0; i < 4; i += 1) {
              const o = st.tokens.r[i];
              if (o >= 0 && o <= 50 && ringIndex('r', o) === cell) score += 90;
            }
          }
          if (score > bestScore) {
            bestScore = score;
            best = ti;
          }
        }
        doMove('g', best);
      }, 750);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [st, roll, doMove]);

  const reset = () => setSt(initialState());

  const canRoll = st.turn === 'r' && st.phase === 'roll' && !st.winner;
  const playerValid = st.turn === 'r' && st.phase === 'pick' ? validMoves(st.tokens.r, st.dice) : [];

  const cells = [];
  for (let r = 0; r < 15; r += 1) {
    for (let c = 0; c < 15; c += 1) {
      const key = `${r}-${c}`;
      let cls = 'ludo-cell';
      const ring = RING_AT[key];
      if (ring != null) {
        if (START_OWNER[ring]) cls += ` start-${START_OWNER[ring]}`;
        else if (SAFE.has(ring)) cls += ' safe';
        else cls += ' path';
      } else if (HOME_AT[key]) {
        cls += ` home-${HOME_AT[key]}`;
      } else {
        cls += ' blank';
      }
      cells.push(<div key={key} className={cls} />);
    }
  }

  // build token render list with small offsets for stacking
  const entries = [];
  for (const who of ['r', 'g']) {
    for (let i = 0; i < 4; i += 1) {
      const pos = st.tokens[who][i];
      const [r, c] = coordOf(who, pos, i);
      entries.push({ who, i, pos, r, c });
    }
  }
  const groups = {};
  for (const e of entries) {
    const key = `${e.r.toFixed(1)}-${e.c.toFixed(1)}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  }

  const bodyCount = { r: st.tokens.r.filter((p) => p === GOAL).length, g: st.tokens.g.filter((p) => p === GOAL).length };

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <Dices size={13} /> Ludo · You (Red) vs Computer (Green)
          </p>
          <h3 className="display mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)]">{st.msg}</h3>
        </div>
        <button type="button" className="pill-btn" onClick={reset}>
          <RotateCcw size={13} /> Play again
        </button>
      </div>

      <div className="ludo-layout mt-6">
        <div className="mx-auto w-full max-w-[560px]">
          <div className="ludo-board">
            {cells}

            <div className="ludo-base r"><div className="ludo-yard" /></div>
            <div className="ludo-base g"><div className="ludo-yard" /></div>
            <div className="ludo-base y"><div className="ludo-yard" /></div>
            <div className="ludo-base b"><div className="ludo-yard" /></div>
            <div className="ludo-center" />

            {entries.map((e) => {
              const gk = `${e.r.toFixed(1)}-${e.c.toFixed(1)}`;
              const list = groups[gk];
              const n = list.length;
              const k = list.indexOf(e);
              let rr = e.r;
              let cc = e.c;
              if (n > 1) {
                cc += (k - (n - 1) / 2) * 0.7;
                rr += k % 2 === 0 ? -0.35 : 0.35;
              }
              const movable = e.who === 'r' && playerValid.includes(e.i);
              return (
                <button
                  key={`${e.who}-${e.i}`}
                  type="button"
                  disabled={!movable}
                  onClick={() => movable && doMove('r', e.i)}
                  className={`ludo-token ${e.who} ${movable ? 'can' : ''}`}
                  style={{
                    left: `${((cc + 0.5) / 15) * 100}%`,
                    top: `${((rr + 0.5) / 15) * 100}%`,
                    background: P[e.who].color,
                  }}
                  aria-label={`${P[e.who].label} token ${e.i + 1}`}
                />
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[color:var(--text-2)]">
            <span className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-full bg-[#ef4444]" /> You: {bodyCount.r}/4 home</span>
            <span className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-full bg-[#22c55e]" /> Computer: {bodyCount.g}/4 home</span>
            <span>· Star dots are safe squares.</span>
          </div>
        </div>

        <div className="rounded-3xl border border-[color:var(--border)] bg-white/70 p-5">
          <p className="label-xs muted">Dice</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <DiceFace value={st.dice} />
            <div className="min-w-0 flex-1">
              <button
                type="button"
                className={`btn-grad !px-5 !py-2.5 ${canRoll ? '' : 'opacity-50'}`}
                onClick={() => canRoll && roll('r')}
                disabled={!canRoll}
              >
                <Dices size={15} /> Roll dice
              </button>
              <p className="muted mt-2 text-[12px] leading-relaxed">
                {st.winner
                  ? st.winner === 'r' ? 'Great game! Press Play again to start a new one.' : 'Good try! Press Play again.'
                  : st.turn === 'r'
                    ? st.phase === 'roll' ? 'Your turn. Press Roll dice.' : st.msg
                    : 'Computer is playing...'}
              </p>
            </div>
          </div>

          <p className="label-xs muted mt-5">How to play</p>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[color:var(--text-2)]">
            <li>• Roll 6 to bring a token out of your yard.</li>
            <li>• Tap a glowing red token to move it by the dice number.</li>
            <li>• Landing on an opponent token sends it back to its yard, unless it is on a safe star square.</li>
            <li>• A 6, a capture, or sending a token home gives you another roll.</li>
            <li>• You need the exact number to enter the home column. Get all 4 tokens home to win.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LudoGame;

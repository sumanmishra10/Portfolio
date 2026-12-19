import React, { useState } from 'react';
import { Grid3x3, RotateCcw } from 'lucide-react';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const winnerOf = (board) => {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { mark: board[a], line: [a, b, c] };
    }
  }
  if (board.every(Boolean)) return { mark: 'draw', line: [] };
  return null;
};

const pickMove = (board) => {
  const empty = board.map((v, i) => (v ? null : i)).filter((i) => i !== null);
  const canWin = (mark) => {
    for (const i of empty) {
      const copy = [...board];
      copy[i] = mark;
      if (winnerOf(copy)?.mark === mark) return i;
    }
    return null;
  };

  const win = canWin('O');
  if (win !== null) return win;
  const block = canWin('X');
  if (block !== null) return block;
  if (empty.includes(4)) return 4;

  const corners = empty.filter((i) => [0, 2, 6, 8].includes(i));
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
};

const EMPTY = Array(9).fill(null);

const TicTacToe = () => {
  const [board, setBoard] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [score, setScore] = useState({ win: 0, loss: 0, draw: 0 });

  const result = winnerOf(board);
  const status = result
    ? result.mark === 'draw'
      ? 'Draw game'
      : result.mark === 'X'
        ? 'You win!'
        : 'Computer wins'
    : 'Your turn: you are X';

  const reset = () => {
    setBoard(EMPTY);
    setBusy(false);
  };

  const play = (index) => {
    if (board[index] || result || busy) return;
    const next = [...board];
    next[index] = 'X';
    setBoard(next);

    const afterPlayer = winnerOf(next);
    if (afterPlayer) {
      if (afterPlayer.mark === 'X') setScore((s) => ({ ...s, win: s.win + 1 }));
      else setScore((s) => ({ ...s, draw: s.draw + 1 }));
      return;
    }

    setBusy(true);
    window.setTimeout(() => {
      const move = pickMove(next);
      const withCpu = [...next];
      withCpu[move] = 'O';
      setBoard(withCpu);
      setBusy(false);
      const afterCpu = winnerOf(withCpu);
      if (afterCpu) {
        if (afterCpu.mark === 'O') setScore((s) => ({ ...s, loss: s.loss + 1 }));
        else setScore((s) => ({ ...s, draw: s.draw + 1 }));
      }
    }, 320);
  };

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <Grid3x3 size={13} /> Tic Tac Toe · You vs Computer
          </p>
          <h3 className="display mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)]">{status}</h3>
        </div>
        <div className="flex items-center gap-2 text-[12px]">
          <span className="stat-pill">Win <strong>{score.win}</strong></span>
          <span className="stat-pill">Draw <strong>{score.draw}</strong></span>
          <span className="stat-pill">Loss <strong>{score.loss}</strong></span>
          <button type="button" className="pill-btn" onClick={reset}>
            <RotateCcw size={13} /> New game
          </button>
        </div>
      </div>

      <div className="ttt-grid mx-auto mt-6">
        {board.map((mark, i) => {
          const hot = result?.line?.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => play(i)}
              className={`ttt-cell ${mark === 'X' ? 'x' : ''} ${mark === 'O' ? 'o' : ''} ${hot ? 'hot' : ''}`}
              disabled={Boolean(mark) || Boolean(result) || busy}
              aria-label={`Cell ${i + 1}${mark ? `, ${mark}` : ''}`}
            >
              {mark}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TicTacToe;

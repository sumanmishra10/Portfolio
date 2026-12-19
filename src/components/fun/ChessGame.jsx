import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crown, RotateCcw } from 'lucide-react';

const START_BOARD =
  'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'
    .split('')
    .map((ch) => (ch === '.' ? null : ch));

const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const RAYS = {
  r: [[-1, 0], [1, 0], [0, -1], [0, 1]],
  b: [[-1, -1], [-1, 1], [1, -1], [1, 1]],
};
RAYS.q = [...RAYS.r, ...RAYS.b];
const KNIGHT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KING_DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

const colorOf = (p) => (p === p.toUpperCase() ? 'w' : 'b');
const other = (c) => (c === 'w' ? 'b' : 'w');
const idx = (r, c) => r * 8 + c;
const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

const initialState = () => ({
  board: [...START_BOARD],
  turn: 'w',
  castling: { wK: true, wQ: true, bK: true, bQ: true },
  ep: null,
});

const findKing = (board, color) => board.indexOf(color === 'w' ? 'K' : 'k');

const isAttacked = (board, sq, by) => {
  if (sq < 0) return false;
  const r = Math.floor(sq / 8);
  const c = sq % 8;

  // pawns
  const pr = by === 'w' ? r + 1 : r - 1;
  for (const dc of [-1, 1]) {
    const nc = c + dc;
    if (inside(pr, nc) && board[idx(pr, nc)] === (by === 'w' ? 'P' : 'p')) return true;
  }

  // knights
  const knight = by === 'w' ? 'N' : 'n';
  for (const [dr, dc] of KNIGHT) {
    const nr = r + dr;
    const nc = c + dc;
    if (inside(nr, nc) && board[idx(nr, nc)] === knight) return true;
  }

  // king
  const king = by === 'w' ? 'K' : 'k';
  for (const [dr, dc] of KING_DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (inside(nr, nc) && board[idx(nr, nc)] === king) return true;
  }

  // sliders
  for (const key of ['r', 'b']) {
    for (const [dr, dc] of RAYS[key]) {
      let nr = r + dr;
      let nc = c + dc;
      while (inside(nr, nc)) {
        const p = board[idx(nr, nc)];
        if (p) {
          if (colorOf(p) === by) {
            const low = p.toLowerCase();
            if (low === key || low === 'q') return true;
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }
  return false;
};

const inCheck = (board, color) => isAttacked(board, findKing(board, color), other(color));

const pseudoMoves = (state, color) => {
  const { board } = state;
  const enemy = other(color);
  const moves = [];
  const add = (from, to, extra = {}) => {
    moves.push({
      from,
      to,
      piece: board[from],
      captured: board[to] || null,
      promo: null,
      double: false,
      ep: false,
      castle: null,
      ...extra,
    });
  };

  for (let from = 0; from < 64; from += 1) {
    const p = board[from];
    if (!p || colorOf(p) !== color) continue;
    const r = Math.floor(from / 8);
    const c = from % 8;
    const low = p.toLowerCase();

    if (low === 'p') {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      const promoRow = color === 'w' ? 0 : 7;
      const oneR = r + dir;
      if (inside(oneR, c) && !board[idx(oneR, c)]) {
        add(from, idx(oneR, c), oneR === promoRow ? { promo: color === 'w' ? 'Q' : 'q' } : {});
        const twoR = r + dir * 2;
        if (r === startRow && !board[idx(twoR, c)]) {
          add(from, idx(twoR, c), { double: true });
        }
      }
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (!inside(oneR, nc)) continue;
        const target = idx(oneR, nc);
        const tp = board[target];
        if (tp && colorOf(tp) === enemy) {
          add(from, target, oneR === promoRow ? { promo: color === 'w' ? 'Q' : 'q' } : {});
        } else if (!tp && state.ep === target) {
          moves.push({
            from,
            to: target,
            piece: p,
            captured: color === 'w' ? 'p' : 'P',
            promo: null,
            double: false,
            ep: true,
            epCaptured: target - dir * 8,
            castle: null,
          });
        }
      }
      continue;
    }

    if (low === 'n') {
      for (const [dr, dc] of KNIGHT) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inside(nr, nc)) continue;
        const tp = board[idx(nr, nc)];
        if (!tp || colorOf(tp) === enemy) add(from, idx(nr, nc));
      }
      continue;
    }

    if (low === 'k') {
      for (const [dr, dc] of KING_DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inside(nr, nc)) continue;
        const tp = board[idx(nr, nc)];
        if (!tp || colorOf(tp) === enemy) add(from, idx(nr, nc));
      }
      // castling
      const rights = state.castling;
      if (color === 'w' && from === 60) {
        if (rights.wK && board[61] === null && board[62] === null && board[63] === 'R'
          && !isAttacked(board, 60, 'b') && !isAttacked(board, 61, 'b') && !isAttacked(board, 62, 'b')) {
          add(from, 62, { castle: 'K' });
        }
        if (rights.wQ && board[59] === null && board[58] === null && board[57] === null && board[56] === 'R'
          && !isAttacked(board, 60, 'b') && !isAttacked(board, 59, 'b') && !isAttacked(board, 58, 'b')) {
          add(from, 58, { castle: 'Q' });
        }
      } else if (color === 'b' && from === 4) {
        if (rights.bK && board[5] === null && board[6] === null && board[7] === 'r'
          && !isAttacked(board, 4, 'w') && !isAttacked(board, 5, 'w') && !isAttacked(board, 6, 'w')) {
          add(from, 6, { castle: 'K' });
        }
        if (rights.bQ && board[3] === null && board[2] === null && board[1] === null && board[0] === 'r'
          && !isAttacked(board, 4, 'w') && !isAttacked(board, 3, 'w') && !isAttacked(board, 2, 'w')) {
          add(from, 2, { castle: 'Q' });
        }
      }
      continue;
    }

    const dirs = low === 'q' ? RAYS.q : RAYS[low];
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inside(nr, nc)) {
        const tp = board[idx(nr, nc)];
        if (!tp) {
          add(from, idx(nr, nc));
        } else {
          if (colorOf(tp) === enemy) add(from, idx(nr, nc));
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }
  return moves;
};

const applyMove = (state, move) => {
  const board = [...state.board];
  const piece = move.piece;
  board[move.from] = null;
  if (move.ep && move.epCaptured != null) board[move.epCaptured] = null;
  board[move.to] = move.promo || piece;

  if (move.castle === 'K') {
    board[move.to - 1] = board[move.to + 1];
    board[move.to + 1] = null;
  } else if (move.castle === 'Q') {
    board[move.to + 1] = board[move.to - 2];
    board[move.to - 2] = null;
  }

  const castling = { ...state.castling };
  if (piece === 'K') { castling.wK = false; castling.wQ = false; }
  if (piece === 'k') { castling.bK = false; castling.bQ = false; }
  if (move.from === 63 || move.to === 63) castling.wK = false;
  if (move.from === 56 || move.to === 56) castling.wQ = false;
  if (move.from === 7 || move.to === 7) castling.bK = false;
  if (move.from === 0 || move.to === 0) castling.bQ = false;

  const ep = move.double ? (move.from + move.to) / 2 : null;

  return {
    board,
    turn: other(state.turn),
    castling,
    ep,
  };
};

const legalMoves = (state, color) => {
  const pseudo = pseudoMoves(state, color);
  const legal = [];
  for (const m of pseudo) {
    const next = applyMove(state, m);
    if (!inCheck(next.board, color)) legal.push(m);
  }
  return legal;
};

const evaluate = (state) => {
  const { board } = state;
  let score = 0;
  for (let i = 0; i < 64; i += 1) {
    const p = board[i];
    if (!p) continue;
    const color = colorOf(p);
    const low = p.toLowerCase();
    const r = Math.floor(i / 8);
    const c = i % 8;
    const sign = color === 'w' ? 1 : -1;
    let val = VALUE[low];
    if (low === 'p') {
      const rank = color === 'w' ? 6 - r : r - 1;
      val += rank * 7 + (c >= 2 && c <= 5 ? 6 : 0);
    } else if (low === 'n' || low === 'b') {
      val += Math.round((3.5 - Math.abs(3.5 - r)) * 5 + (3.5 - Math.abs(3.5 - c)) * 5);
    } else if (low === 'k') {
      const home = color === 'w' ? r >= 6 : r <= 1;
      val += home ? 18 : 0;
    }
    score += sign * val;
  }
  return score;
};

const search = (state, depth, alpha, beta) => {
  if (depth === 0) return evaluate(state);
  const moves = legalMoves(state, state.turn);
  if (!moves.length) {
    if (inCheck(state.board, state.turn)) {
      return state.turn === 'w' ? -100000 - depth : 100000 + depth;
    }
    return 0;
  }

  // captures first for better pruning
  moves.sort((a, b) => (b.captured ? VALUE[b.captured.toLowerCase()] : 0) - (a.captured ? VALUE[a.captured.toLowerCase()] : 0));

  if (state.turn === 'w') {
    let best = -Infinity;
    for (const m of moves) {
      const score = search(applyMove(state, m), depth - 1, alpha, beta);
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of moves) {
    const score = search(applyMove(state, m), depth - 1, alpha, beta);
    if (score < best) best = score;
    if (best < beta) beta = best;
    if (alpha >= beta) break;
  }
  return best;
};

const pickAiMove = (state) => {
  const moves = legalMoves(state, 'b');
  if (!moves.length) return null;
  moves.sort((a, b) => (b.captured ? VALUE[b.captured.toLowerCase()] : 0) - (a.captured ? VALUE[a.captured.toLowerCase()] : 0));
  let bestMove = moves[0];
  let bestScore = Infinity;
  for (const m of moves) {
    const raw = search(applyMove(state, m), 1, -Infinity, Infinity);
    const score = raw + (Math.random() - 0.5) * 6;
    if (score < bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }
  return bestMove;
};

const describe = (state) => {
  const moves = legalMoves(state, state.turn);
  const check = inCheck(state.board, state.turn);
  if (!moves.length) {
    if (check) {
      return {
        over: true,
        check: true,
        text: state.turn === 'w' ? 'Checkmate. Computer wins.' : 'Checkmate. You win!',
      };
    }
    return { over: true, check: false, text: 'Stalemate. The game is a draw.' };
  }
  if (check) {
    return {
      over: false,
      check: true,
      text: state.turn === 'w' ? 'Check! Your turn to move.' : 'Check! Computer is thinking...',
    };
  }
  return {
    over: false,
    check: false,
    text: state.turn === 'w' ? 'Your turn. You play White.' : 'Computer is thinking...',
  };
};

const ChessGame = () => {
  const [state, setState] = useState(initialState);
  const [selected, setSelected] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [busy, setBusy] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const myMoves = useMemo(() => legalMoves(state, 'w'), [state]);
  const info = useMemo(() => describe(state), [state]);
  const checkedKing = info.check ? findKing(state.board, state.turn) : -1;

  const reset = () => {
    window.clearTimeout(timerRef.current);
    setState(initialState());
    setSelected(null);
    setLastMove(null);
    setBusy(false);
  };

  const clickSquare = (i) => {
    if (busy || info.over || state.turn !== 'w') return;

    if (selected !== null) {
      const move = myMoves.find((m) => m.from === selected && m.to === i);
      if (move) {
        const next = applyMove(state, move);
        setState(next);
        setLastMove(move);
        setSelected(null);
        setBusy(true);
        timerRef.current = window.setTimeout(() => {
          const reply = pickAiMove(next);
          if (reply) {
            const after = applyMove(next, reply);
            setState(after);
            setLastMove(reply);
          }
          setBusy(false);
        }, 420);
        return;
      }
    }

    const piece = state.board[i];
    if (piece && colorOf(piece) === 'w') setSelected(i);
    else setSelected(null);
  };

  const legalTargets = useMemo(() => {
    if (selected === null) return new Set();
    return new Set(myMoves.filter((m) => m.from === selected).map((m) => m.to));
  }, [myMoves, selected]);

  const lastMoveSquares = lastMove ? [lastMove.from, lastMove.to] : [];

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <Crown size={13} /> Chess · You vs Computer
          </p>
          <h3 className="display mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)]">{info.text}</h3>
        </div>
        <button type="button" className="pill-btn" onClick={reset}>
          <RotateCcw size={13} /> New game
        </button>
      </div>

      <div className="chess-wrap mt-6">
        <div className="chess-board mx-auto w-full">
          {state.board.map((piece, i) => {
            const r = Math.floor(i / 8);
            const c = i % 8;
            const dark = (r + c) % 2 === 1;
            const isSel = selected === i;
            const canMove = legalTargets.has(i);
            const isLast = lastMoveSquares.includes(i);
            const isCheckSq = checkedKing === i;
            const capturable = canMove && Boolean(piece);
            return (
              <button
                key={i}
                type="button"
                onClick={() => clickSquare(i)}
                className={`chess-sq ${dark ? 'sq-dark' : 'sq-light'} ${isSel ? 'sel' : ''} ${isLast ? 'last' : ''} ${isCheckSq ? 'check' : ''}`}
                aria-label={`Square ${String.fromCharCode(97 + c)}${8 - r}${piece ? `, ${colorOf(piece) === 'w' ? 'white' : 'black'} ${piece.toUpperCase()}` : ''}`}
              >
                {piece && (
                  <span className={`chess-piece ${colorOf(piece)}`}>{GLYPH[piece.toUpperCase()]}</span>
                )}
                {canMove && !capturable && <span className="dot" />}
                {capturable && <span className="cap-ring" />}
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl border border-[color:var(--border)] bg-white/70 p-5">
          <p className="label-xs muted">How to play</p>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[color:var(--text-2)]">
            <li>• You play White. The computer plays Black.</li>
            <li>• Tap one of your pieces, then tap a glowing square to move.</li>
            <li>• Capturing a piece is shown with a ring around the square.</li>
            <li>• Castling, en passant and check are included.</li>
            <li>• A pawn that reaches the last row becomes a Queen.</li>
          </ul>
          <div className="mt-4 rounded-2xl border border-dashed border-[color:var(--border)] px-4 py-3 text-[12px] text-[color:var(--text-2)]">
            Tip: protect your pieces and bring your Queen and Rooks out early. The computer looks 2 moves ahead.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChessGame;

import { useState, useEffect } from "react";
import { Chess, type Square } from "chess.js";

const icons = { p: "♟", k: "♚", q: "♛", b: "♝", r: "♜", n: "♞" };
const values = { p: 1, k: 0, q: 9, b: 3, r: 5, n: 3 };
export function ChessTable() {
  const [moves, setMoves] = useState<string[]>([]),
    [from, pick] = useState<Square | null>(null);
  const board = new Chess();
  for (const san of moves) board.move(san);
  const over = board.isGameOver(),
    bot = board.turn() === "b";
  const legal = from ? board.moves({ square: from, verbose: true }) : [];
  useEffect(() => {
    if (!bot || over) return;
    const id = setTimeout(() => {
      const position = new Chess();
      for (const san of moves) position.move(san);
      const choices = position.moves({ verbose: true }).map((move) => {
        position.move(move.san);
        const risk = position.isAttacked(move.to, "w")
          ? values[move.piece] * 0.65
          : 0;
        position.undo();
        return {
          san: move.san,
          rank:
            Math.random() +
            (move.san.includes("#") ? 100 : 0) +
            (move.captured ? values[move.captured] : 0) +
            (move.promotion ? 8 : 0) +
            (move.san.includes("+") ? 0.6 : 0) -
            risk,
        };
      });
      choices.sort((a, b) => b.rank - a.rank);
      setMoves([...moves, choices[0].san]);
    }, 500);
    return () => clearTimeout(id);
  }, [moves, over, bot]);
  const status = board.isCheckmate()
    ? bot
      ? "You win"
      : "Tara wins"
    : over
      ? "Draw"
      : bot
        ? "Tara is thinking…"
        : board.inCheck()
          ? "Check · Your move"
          : "Your move · White";
  return (
    <>
      <p>
        {status} {moves.length > 0 ? " · " + moves.slice(-2).join(" ") : ""}
      </p>
      <div className="chess-grid">
        {board
          .board()
          .flat()
          .map((piece, i) => {
            const sq = ("abcdefgh"[i % 8] + (8 - Math.floor(i / 8))) as Square;
            const move = legal.find(
              (m) => m.to === sq && (!m.promotion || m.promotion === "q"),
            );
            return (
              <button
                key={sq}
                disabled={bot || over}
                aria-label={sq + (piece ? " " + piece.color + piece.type : "")}
                className={[
                  (i + Math.floor(i / 8)) % 2 ? "dark" : "",
                  piece?.color === "w" ? "ivory" : "",
                  from === sq ? "chosen" : move ? "legal" : "",
                ].join(" ")}
                onClick={() => {
                  if (move) {
                    setMoves([...moves, move.san]);
                    pick(null);
                  } else pick(piece?.color === "w" && from !== sq ? sq : null);
                }}
              >
                {piece ? icons[piece.type] : ""}
              </button>
            );
          })}
      </div>
      <small>
        Choose a white piece, then a marked square. Pawns promote to queens.
      </small>
      <button
        onClick={() => {
          setMoves([]);
          pick(null);
        }}
      >
        New game
      </button>
    </>
  );
}

const track = [
  0, 1, 2, 3, 4, 5, 6, 13, 20, 27, 34, 41, 48, 47, 46, 45, 44, 43, 42, 35, 28,
  21, 14, 7,
];
const roll = () => 1 + Math.floor(Math.random() * 6);
const cell = (p: number, i: number) =>
  p < 0 || p === 24 ? -1 : track[(p + (i >= 2 ? 12 : 0)) % 24];
function options(p: number[], side: number, d: number) {
  return [side, side + 1].filter((i) => (p[i] < 0 ? d === 6 : p[i] + d <= 24));
}
function moveToken(p: number[], i: number, d: number) {
  const next = p.slice();
  next[i] = next[i] < 0 ? 0 : next[i] + d;
  const dest = cell(next[i], i);
  if (![-1, 0, 48].includes(dest))
    next.forEach((v, j) => {
      if (i < 2 !== j < 2 && cell(v, j) === dest) next[j] = -1;
    });
  return next;
}
export function Ludo() {
  const [tokens, set] = useState([0, -1, 0, -1]),
    [die, dice] = useState(0),
    [bot, turn] = useState(false),
    [last, log] = useState("One token each on the board.");
  const winner =
    tokens[0] + tokens[1] === 48
      ? "You win!"
      : tokens[2] + tokens[3] === 48
        ? "Tara wins!"
        : "";
  useEffect(() => {
    if (!bot || winner) return;
    const id = setTimeout(() => {
      const n = roll(),
        valid = options(tokens, 2, n);
      const i = valid.find((i) => tokens[i] === -1) ?? valid[0];
      if (i !== undefined) set(moveToken(tokens, i, n));
      log(
        "Tara rolled " +
          n +
          (i === undefined ? " · Passed" : " · Moved " + (i === 2 ? "A" : "B")),
      );
      turn(n === 6 && valid.length > 0);
    }, 800);
    return () => clearTimeout(id);
  }, [bot, tokens, winner]);
  return (
    <>
      <p>{winner || last}</p>
      <div className="ludo-grid">
        {Array.from({ length: 49 }, (_, k) => (
          <div key={k} className={track.includes(k) ? "track" : ""}>
            {tokens.map((v, i) =>
              cell(v, i) === k ? (
                <b key={i} className={i < 2 ? "you" : "tara"}>
                  {i % 2 ? "B" : "A"}
                </b>
              ) : null,
            )}
            {k === 0 ? "★" : k === 48 ? "★" : ""}
          </div>
        ))}
        <section>
          <strong>
            {winner ||
              (bot ? "Tara’s turn" : die ? "Rolled " + die : "Your turn")}
          </strong>
          <small>
            You ·{" "}
            {tokens
              .slice(0, 2)
              .map((v) => (v < 0 ? "Base" : v + "/24"))
              .join(" · ")}
          </small>
          <small>
            Tara ·{" "}
            {tokens
              .slice(2)
              .map((v) => (v < 0 ? "Base" : v + "/24"))
              .join(" · ")}
          </small>
        </section>
      </div>
      <small>
        You’re green. Race clockwise. Six brings a token out or gives another
        roll. Land on orange to send it back, except on stars. Finish both on
        exactly 24.
      </small>
      {winner ? (
        <button
          onClick={() => {
            set([0, -1, 0, -1]);
            turn(false);
            dice(0);
            log("New round");
          }}
        >
          Rematch
        </button>
      ) : die ? (
        [0, 1].map((i) => (
          <button
            key={i}
            disabled={!options(tokens, 0, die).includes(i)}
            onClick={() => {
              set(moveToken(tokens, i, die));
              log("You moved " + (i ? "B" : "A") + " · " + die);
              turn(die !== 6);
              dice(0);
            }}
          >
            Move {i ? "B" : "A"}
          </button>
        ))
      ) : (
        <button
          disabled={bot}
          onClick={() => {
            const n = roll();
            if (options(tokens, 0, n).length) {
              dice(n);
              log("You rolled " + n);
            } else {
              log("Rolled " + n + " · No move");
              turn(true);
            }
          }}
        >
          Roll die
        </button>
      )}
    </>
  );
}

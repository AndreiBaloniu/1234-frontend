// src/pages/SingleClassicPage.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import RetroButton from "../components/RetroButton.jsx";
import TileInput from "../components/TileInput.jsx";
import TileRow from "../components/TileRow.jsx";
import { isFourDigits } from "../lib/validate.js";

function generateSecret() {
  let s = "";
  while (s.length < 4) s += Math.floor(Math.random() * 10);
  return s;
}
function countCorrectPositions(guess, secret) {
  let c = 0;
  for (let i = 0; i < 4; i++) if (guess[i] === secret[i]) c++;
  return c;
}
function allPossibleGuesses() {
  const list = [];
  for (let i = 0; i < 10000; i++) list.push(i.toString().padStart(4, "0"));
  return list;
}
function filterCandidates(candidates, guess, feedback) {
  return candidates.filter(
    (cand) => countCorrectPositions(guess, cand) === feedback
  );
}

export default function SingleClassicPage({ go }) {
  const [phase, setPhase] = useState("setup"); // setup -> play -> win
  const [playerSecretInput, setPlayerSecretInput] = useState("");
  const [playerSecret, setPlayerSecret] = useState("");
  const [botSecret, setBotSecret] = useState("");

  const [history, setHistory] = useState([]);
  const [turn, setTurn] = useState("player");
  const [winner, setWinner] = useState(null);

  const [botCandidates, setBotCandidates] = useState(allPossibleGuesses());
  const tileRef = useRef(null);

  const [isMobile, setIsMobile] = useState(
    window.matchMedia("(max-width: 719px)").matches
  );
  const [mobileView, setMobileView] = useState("you"); // 'you' | 'opp'
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 719px)");
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener?.("change", handler);
    mq.addListener?.(handler);
    return () => {
      mq.removeEventListener?.("change", handler);
      mq.removeListener?.(handler);
    };
  }, []);
  const showYou = !isMobile || mobileView === "you";
  const showOpp = !isMobile || mobileView === "opp";

  const startFresh = () => {
    setPhase("setup");
    setPlayerSecretInput("");
    setPlayerSecret("");
    setBotSecret("");
    setHistory([]);
    setTurn("player");
    setWinner(null);
    setBotCandidates(allPossibleGuesses());
    tileRef.current?.clear?.();
  };

  const lockPlayerSecret = () => {
    if (!isFourDigits(playerSecretInput)) return;
    setPlayerSecret(playerSecretInput);
    setBotSecret(generateSecret());
    setHistory([]);
    setTurn("player");
    setWinner(null);
    setBotCandidates(allPossibleGuesses());
    setPhase("play");
    tileRef.current?.clear?.();
  };

  const submitGuess = (g) => {
    if (!isFourDigits(g) || winner || phase !== "play") return;
    const correctCount = countCorrectPositions(g, botSecret);
    const entry = { by: "player", guess: g, correctCount, ts: Date.now() };
    const newHist = [...history, entry];
    setHistory(newHist);

    if (correctCount === 4) {
      setWinner("player");
      setPhase("win");
      return;
    }
    setTurn("bot");
    setTimeout(() => botTurn(newHist), 700);
  };

  const botTurn = (currentHistory) => {
    if (winner || phase !== "play") return;

    // prune with bot guesses so far
    let candidates = botCandidates;
    for (const h of currentHistory) {
      if (h.by === "bot") {
        candidates = filterCandidates(candidates, h.guess, h.correctCount);
      }
    }
    if (candidates.length === 0) candidates = allPossibleGuesses();

    const guess = candidates[Math.floor(Math.random() * candidates.length)];
    const correctCount = countCorrectPositions(guess, playerSecret);

    const entry = { by: "bot", guess, correctCount, ts: Date.now() };
    const newHist = [...currentHistory, entry];

    setHistory(newHist);
    setBotCandidates(filterCandidates(candidates, guess, correctCount));

    if (correctCount === 4) {
      setWinner("bot");
      setPhase("win");
    } else {
      setTurn("player");
    }
  };

  const myGuesses = useMemo(
    () => history.filter((h) => h.by === "player"),
    [history]
  );
  const botGuesses = useMemo(
    () => history.filter((h) => h.by === "bot"),
    [history]
  );

  const youWon = winner === "player";

  return (
    <div className="card grid" style={{ justifyItems: "stretch" }}>
      <div className="banner">
        Single Player — Classic
        {phase === "win" ? (
          <span
            style={{ color: youWon ? "var(--lime)" : "#fb7185", marginLeft: 8 }}
          >
            {youWon ? "You win! 🎉" : "Bot wins 🤖"}
          </span>
        ) : (
          <span className="small" style={{ marginLeft: 8 }}>
            (lock your secret, then duel the bot)
          </span>
        )}
      </div>

      <div className="actions" style={{ justifyContent: "center" }}>
        <RetroButton variant="back" onClick={() => go("menu")}>
          Back
        </RetroButton>
        <RetroButton onClick={startFresh}>New Match</RetroButton>
      </div>

      {phase === "setup" && (
        <div className="grid" style={{ justifyItems: "center" }}>
          <div
            className="grid"
            style={{
              gridTemplateColumns: "1fr auto",
              gap: 8,
              width: "min(420px,100%)",
            }}
          >
            <input
              className="input"
              placeholder="Choose your 4-digit secret"
              value={playerSecretInput}
              maxLength={4}
              onChange={(e) =>
                setPlayerSecretInput(e.target.value.replace(/\D/g, ""))
              }
            />
            <RetroButton
              onClick={lockPlayerSecret}
              disabled={!isFourDigits(playerSecretInput)}
            >
              Lock
            </RetroButton>
          </div>
          <div className="small">Digits only. You’ll take the first turn.</div>
        </div>
      )}

      {phase !== "setup" && (
        <>
          {isMobile && (
            <div className="actions" style={{ justifyContent: "center" }}>
              <RetroButton
                onClick={() => setMobileView("you")}
                disabled={mobileView === "you"}
              >
                Your guesses
              </RetroButton>
              <RetroButton
                onClick={() => setMobileView("opp")}
                disabled={mobileView === "opp"}
              >
                Bot
              </RetroButton>
            </div>
          )}

          <div className="split">
            {/* Opponent LEFT, You RIGHT */}
            {showOpp && (
              <div className={`panel left ${turn === "bot" ? "active" : ""}`}>
                <div className="panel-title">Bot 🤖</div>
                <div className="feed">
                  {botGuesses.map((h, idx) => (
                    <TileRow
                      key={idx}
                      value={h.guess}
                      label={`${h.correctCount}/4`}
                    />
                  ))}
                </div>
              </div>
            )}

            {showYou && (
              <div
                className={`panel right ${turn === "player" ? "active" : ""}`}
              >
                <div className="panel-title">You</div>
                <div className="feed">
                  {myGuesses.map((h, idx) => (
                    <TileRow
                      key={idx}
                      value={h.guess}
                      label={`${h.correctCount}/4`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {phase === "play" && turn === "player" && (
        <div className="grid" style={{ justifyItems: "center" }}>
          <TileInput ref={tileRef} onSubmit={submitGuess} disabled={false} />
          <div className="actions">
            <RetroButton
              onClick={() => {
                const val = tileRef.current?.getValue?.() || "";
                if (val.length === 4) submitGuess(val);
              }}
            >
              Submit Guess
            </RetroButton>
          </div>
          <div className="small">Press Enter or tap Submit.</div>
        </div>
      )}

      {phase === "win" && (
        <div className="grid" style={{ justifyItems: "center", marginTop: 12 }}>
          <div className="small" style={{ color: "var(--lime)" }}>
            Your secret: <b>{playerSecret}</b>
          </div>
          <div className="small" style={{ color: "var(--lime)" }}>
            Bot’s secret: <b>{botSecret}</b>
          </div>
          <div className="actions">
            <RetroButton onClick={startFresh}>Play again</RetroButton>
            <RetroButton variant="back" onClick={() => go("menu")}>
              Back to menu
            </RetroButton>
          </div>
        </div>
      )}
    </div>
  );
}

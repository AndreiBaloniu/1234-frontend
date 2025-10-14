// src/pages/PlayPage.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import RetroButton from "../components/RetroButton.jsx";
import TileInput from "../components/TileInput.jsx";
import TileRow from "../components/TileRow.jsx";

export default function PlayPage({
  room,
  iAmTurn,
  myGuesses,
  oppGuesses,
  submitGuess,
  tileRef,
  onLeaveClick,
}) {
  const [isMobile, setIsMobile] = useState(
    window.matchMedia("(max-width: 719px)").matches
  );
  const [mobileView, setMobileView] = useState("you"); // 'you' | 'opp'

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 719px)");
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener?.("change", handler);
    // Safari/older fallback
    mq.addListener?.(handler);
    return () => {
      mq.removeEventListener?.("change", handler);
      mq.removeListener?.(handler);
    };
  }, []);

  // for mobile: show only selected side
  const showYou = !isMobile || mobileView === "you";
  const showOpp = !isMobile || mobileView === "opp";

  return (
    <div className="card grid" style={{ justifyItems: "stretch" }}>
      <div className={`banner ${iAmTurn ? "turn-banner" : ""}`}>
        <span className="turn-chip">
          {iAmTurn ? "YOUR TURN" : "OPPONENT TURN"}
        </span>
        &nbsp;— {iAmTurn ? "type your guess in the tiles" : "hang tight"}
      </div>

      <div className="actions" style={{ justifyContent: "center" }}>
        <RetroButton variant="leave" onClick={onLeaveClick}>
          Leave
        </RetroButton>
      </div>

      {/* Mobile toggle */}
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
            Opponent
          </RetroButton>
        </div>
      )}

      {/* Panels: Opponent LEFT, You RIGHT (desktop); mobile uses toggle above */}
      <div className="split">
        {showOpp && (
          <div className={`panel left ${!iAmTurn ? "active" : ""}`}>
            <div className="panel-title">Opponent</div>
            <div className="feed">
              {oppGuesses.slice(-10).map((h, idx) => (
                <TileRow
                  key={idx}
                  value={h.guess}
                  label={
                    room?.mode === "REVEAL_POSITIONS"
                      ? `${h.correctCount}/4  ${h.feedbackMask || ""}`
                      : room?.mode === "REVEAL_DIGITS"
                      ? `${h.correctCount}/4  [${(h.feedbackDigits || []).join(
                          ", "
                        )}]`
                      : `${h.correctCount}/4`
                  }
                />
              ))}
            </div>
          </div>
        )}

        {showYou && (
          <div className={`panel right ${iAmTurn ? "active" : ""}`}>
            <div className="panel-title">You</div>
            <div className="feed">
              {myGuesses.slice(-10).map((h, idx) => (
                <TileRow
                  key={idx}
                  value={h.guess}
                  label={
                    room?.mode === "REVEAL_POSITIONS"
                      ? `${h.correctCount}/4  ${h.feedbackMask || ""}`
                      : room?.mode === "REVEAL_DIGITS"
                      ? `${h.correctCount}/4  [${(h.feedbackDigits || []).join(
                          ", "
                        )}]`
                      : `${h.correctCount}/4`
                  }
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid" style={{ justifyItems: "center" }}>
        <TileInput ref={tileRef} onSubmit={submitGuess} disabled={!iAmTurn} />
        <div className="actions mobile-submit">
          <RetroButton
            onClick={() => {
              const val = tileRef.current?.getValue?.() || "";
              if (val.length === 4) submitGuess(val);
            }}
            disabled={!iAmTurn}
          >
            Submit Guess
          </RetroButton>
        </div>
        <div className="small">
          {iAmTurn ? "Press Enter or tap Submit." : "Waiting for opponent…"}
        </div>
      </div>
    </div>
  );
}

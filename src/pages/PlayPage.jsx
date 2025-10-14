import RetroButton from "../components/RetroButton.jsx";
import TileRow from "../components/TileRow.jsx";
import TileInput from "../components/TileInput.jsx";

export default function PlayPage({
  room,
  iAmTurn,
  myGuesses,
  oppGuesses,
  submitGuess,
  tileRef,
  onLeaveClick,
}) {
  if (!room) return null;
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

      <div className="split">
        <div className={`panel left ${iAmTurn ? "active" : ""}`}>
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
        <div className={`panel right ${!iAmTurn ? "active" : ""}`}>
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

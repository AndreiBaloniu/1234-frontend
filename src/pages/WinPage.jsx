import RetroButton from "../components/RetroButton.jsx";
import TileRow from "../components/TileRow.jsx";

export default function WinPage({
  iWon,
  myGuesses,
  oppGuesses,
  playAgain,
  leaveRoom,
}) {
  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
      <div
        className="banner"
        style={{ color: iWon ? "var(--lime)" : "#fb7185" }}
      >
        {iWon ? "You win!" : "You lost! Next time will be yours!"}
      </div>
      <div className="split">
        <div className="panel left">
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
        <div className="panel right">
          <div className="panel-title">Opponent</div>
          <div className="feed">
            {oppGuesses.map((h, idx) => (
              <TileRow
                key={idx}
                value={h.guess}
                label={`${h.correctCount}/4`}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="actions">
        <RetroButton onClick={playAgain}>Play again</RetroButton>
        <RetroButton variant="leave" onClick={() => leaveRoom()}>
          Back to menu
        </RetroButton>
      </div>
    </div>
  );
}

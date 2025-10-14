// src/pages/WinPage.jsx
import RetroButton from "../components/RetroButton.jsx";
import TileRow from "../components/TileRow.jsx";
import { useEffect, useState } from "react";

export default function WinPage({
  iWon,
  myGuesses,
  oppGuesses,
  playAgain,
  leaveRoom,
}) {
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

  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
      <div
        className="banner"
        style={{ color: iWon ? "var(--lime)" : "#fb7185" }}
      >
        {iWon ? "You win! 🎉" : "You lost! Next time will be yours!"}
      </div>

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

      <div className="split">
        {showOpp && (
          <div className="panel left">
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
        )}
        {showYou && (
          <div className="panel right">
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

      <div className="actions">
        <RetroButton onClick={playAgain}>Play again</RetroButton>
        <RetroButton variant="leave" onClick={leaveRoom}>
          Back to menu
        </RetroButton>
      </div>
    </div>
  );
}

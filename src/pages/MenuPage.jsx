// src/pages/MenuPage.jsx
import { useEffect, useState } from "react";
import RetroButton from "../components/RetroButton.jsx";
import HowToModal from "../components/HowToModal.jsx";

const SEEN_KEY = "1234:seenHowTo";

export default function MenuPage({ name, setName, go }) {
  const [openHowTo, setOpenHowTo] = useState(false);

  useEffect(() => {
    try {
      const seen = localStorage.getItem(SEEN_KEY);
      if (!seen) setOpenHowTo(true);
    } catch {}
  }, []);

  const dontShowAgain = () => {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
  };

  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
      <div className="grid" style={{ width: "min(420px,100%)" }}>
        <label className="small">Player name</label>
        <input
          className="input"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="actions">
        <RetroButton onClick={() => go("modes")}>Play</RetroButton>
        <RetroButton variant="back" onClick={() => setOpenHowTo(true)}>
          How to Play
        </RetroButton>
      </div>

      <HowToModal
        open={openHowTo}
        initialIndex={0}
        onClose={() => setOpenHowTo(false)}
        onDontShowAgain={dontShowAgain}
      />
    </div>
  );
}

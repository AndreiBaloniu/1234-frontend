// src/pages/ModesPage.jsx
import RetroButton from "../components/RetroButton.jsx";

const MODES = {
  CLASSIC: { key: "CLASSIC", label: "Classic (X/4 only)" },
  REVEAL_DIGITS: { key: "REVEAL_DIGITS", label: "Reveal digits" },
  REVEAL_POSITIONS: { key: "REVEAL_POSITIONS", label: "Reveal positions" },
};

export default function ModesPage({ mode, setMode, go }) {
  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
      <div className="banner">Choose a mode</div>

      <div className="actions" style={{ marginTop: 4 }}>
        {/* New: Single Player entry */}
        <RetroButton onClick={() => go("single")}>
          Single Player (Classic)
        </RetroButton>
      </div>

      <div className="actions">
        {Object.values(MODES).map((m) => (
          <RetroButton
            key={m.key}
            onClick={() => {
              setMode(m.key);
              go("home");
            }}
          >
            {m.label}
          </RetroButton>
        ))}
      </div>

      <div className="actions">
        <RetroButton variant="back" onClick={() => go("menu")}>
          Back
        </RetroButton>
      </div>

      <div className="small">
        Play solo in Classic, or pick a multiplayer mode then create / join a
        room.
      </div>
    </div>
  );
}

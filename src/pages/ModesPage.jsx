import RetroButton from "../components/RetroButton.jsx";
import { MODES } from "../lib/constants.js";

export default function ModesPage({ mode, setMode, go }) {
  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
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
      <div className="small">Choose a mode, then create or join a room.</div>
    </div>
  );
}

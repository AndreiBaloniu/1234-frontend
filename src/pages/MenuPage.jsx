import RetroButton from "../components/RetroButton.jsx";

export default function MenuPage({ name, setName, go }) {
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
      </div>
    </div>
  );
}

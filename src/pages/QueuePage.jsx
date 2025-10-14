import RetroButton from "../components/RetroButton.jsx";

export default function QueuePage({ modeLabel, onCancel }) {
  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
      <div className="banner">Searching for an opponent…</div>
      <div className="small">Mode: {modeLabel}</div>
      <div className="actions">
        <RetroButton variant="back" onClick={onCancel}>
          Cancel
        </RetroButton>
      </div>
    </div>
  );
}

import RetroButton from "../components/RetroButton.jsx";

export default function SecretPage({ onLeaveClick }) {
  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
      <div className="banner">
        Waiting for both players to lock their secrets…
      </div>
      <div className="actions">
        <RetroButton variant="leave" onClick={onLeaveClick}>
          Leave Room
        </RetroButton>
      </div>
    </div>
  );
}

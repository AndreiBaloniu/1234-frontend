import RetroButton from "../components/RetroButton.jsx";

export default function HomePage({
  joinCode,
  setJoinCode,
  createRoom,
  joinRoom,
  go,
}) {
  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
      <div className="actions">
        <RetroButton onClick={createRoom}>Create Room</RetroButton>
      </div>
      <div
        className="grid"
        style={{
          gridTemplateColumns: "1fr",
          gap: 12,
          width: "min(420px,100%)",
        }}
      >
        <input
          className="input"
          placeholder="Enter Code"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
        />
        <RetroButton onClick={joinRoom}>Join</RetroButton>
      </div>
      <div className="actions">
        <RetroButton variant="back" onClick={() => go("modes")}>
          Back
        </RetroButton>
      </div>
      <p className="small">
        Share your room code or paste one to join from another device.
      </p>
    </div>
  );
}

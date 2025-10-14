import RetroButton from "../components/RetroButton.jsx";

export default function LobbyPage({
  room,
  myId,
  secret,
  setSecret,
  submitSecret,
  onLeaveClick, // <-- renamed
}) {
  if (!room) return null;
  return (
    <div className="card grid" style={{ justifyItems: "center" }}>
      <div className="banner">
        {room.players.length < 2
          ? "Waiting for an opponent…"
          : "Both players here!"}
      </div>
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          lineHeight: "2",
          textAlign: "center",
        }}
      >
        {room.players.map((p) => (
          <li key={p.id}>
            {p.id === myId ? "🟢" : "🔹"} {p.name}
          </li>
        ))}
      </ul>

      <div
        className="grid"
        style={{
          gridTemplateColumns: "1fr auto",
          gap: 8,
          width: "min(420px,100%)",
        }}
      >
        <input
          className="input"
          placeholder="Set your 4-digit secret"
          value={secret}
          maxLength={4}
          onChange={(e) => setSecret(e.target.value.replace(/\D/g, ""))}
        />
        <RetroButton
          onClick={submitSecret}
          disabled={!/^\d{4}$/.test(secret) || (room?.players?.length ?? 0) < 2}
        >
          Lock
        </RetroButton>
      </div>

      <div className="actions">
        <RetroButton variant="leave" onClick={onLeaveClick}>
          Leave Room
        </RetroButton>
      </div>
    </div>
  );
}

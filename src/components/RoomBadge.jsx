export default function RoomBadge({ room, copied, onCopy }) {
  if (!room) return null;
  return (
    <div className="room">
      <button
        className={`btn ${copied ? "flash" : ""}`}
        onClick={onCopy}
        title="Copy room code"
      >
        Room: {room.code}
      </button>
      {" • "}
      {room.mode}
    </div>
  );
}

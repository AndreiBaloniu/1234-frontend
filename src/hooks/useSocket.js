// hooks/useSocket.js
import { useEffect, useRef } from "react";
import io from "socket.io-client";

export default function useSocket(serverUrl, handlers) {
  const sockRef = useRef(null);

  useEffect(() => {
    const s = io(serverUrl, { transports: ["websocket"] });
    sockRef.current = s;

    s.on("connect", () => handlers?.onConnect?.(s.id));
    s.on("room-update", handlers?.onRoomUpdate);
    s.on("history-update", handlers?.onHistoryUpdate);
    s.on("room-reset", handlers?.onRoomReset);
    s.on("game-over", handlers?.onGameOver);
    s.on("room-destroyed", handlers?.onRoomDestroyed);
    s.on("error-msg", handlers?.onError);
    // NEW:
    s.on("disconnect", handlers?.onDisconnect);

    return () => s.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverUrl]);

  return sockRef;
}

import { useMemo, useRef, useState, useEffect } from "react";
import Header from "./components/Header.jsx";
import RoomBadge from "./components/RoomBadge.jsx";
import ConfirmModal from "./components/ConfirmModal.jsx";
import { MODES } from "./lib/constants.js";
import { getSavedName, saveName } from "./lib/storage.js";
import useSocket from "./hooks/useSocket.js";
import useNavigation from "./hooks/useNavigation.js";

// pages
import MenuPage from "./pages/MenuPage.jsx";
import ModesPage from "./pages/ModesPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LobbyPage from "./pages/LobbyPage.jsx";
import SecretPage from "./pages/SecretPage.jsx";
import PlayPage from "./pages/PlayPage.jsx";
import WinPage from "./pages/WinPage.jsx";
import SingleClassicPage from "./pages/SingleClassicPage.jsx";
import QueuePage from "./pages/QueuePage.jsx";

const SERVER = import.meta.env.VITE_SERVER || "http://localhost:4000";

export default function App() {
  const [step, setStep] = useState("menu");
  const [me, setMe] = useState({ id: null, name: getSavedName() });
  const [room, setRoom] = useState(null);
  const [history, setHistory] = useState([]);
  const [mode, setMode] = useState(MODES.CLASSIC.key);
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);
  const tileRef = useRef(null);
  const [confirm, setConfirm] = useState({
    open: false,
    message: "Leave this room?",
    onYes: null,
  });
  const [isQueuing, setIsQueuing] = useState(false);

  const iAmTurn = useMemo(() => room?.currentTurn === me.id, [room, me.id]);
  const iWon = useMemo(() => room?.winner === me.id, [room, me.id]);

  const showRoomBadge =
    !!room && ["lobby", "secret", "play", "win"].includes(step);

  const sockRef = useSocket(SERVER, {
    onConnect: (id) => setMe((m) => ({ ...m, id })),
    onRoomUpdate: (r) => {
      setRoom(r);
      const ready = r.players.length === 2 && r.players.every((p) => p.ready);
      if (!r.winner && ready) go("play");
      if (r.winner) go("win");
    },
    onHistoryUpdate: setHistory,
    onRoomReset: (r) => {
      setHistory([]);
      setRoom(r);
      setSecret("");
      go("lobby");
    },
    onGameOver: ({ winner }) => {
      setRoom((r) => (r ? { ...r, winner } : r));
      go("win");
    },
    onRoomDestroyed: ({ reason }) => {
      setInfo(
        reason === "player-left"
          ? "The other player left. Room closed."
          : "Room closed."
      );
      setHistory([]);
      setSecret("");
      setRoom(null);
      go("home");
    },
    onError: setError,
    onDisconnect: () => {
      if (room?.code) {
        setInfo("Connection lost. The room was closed.");
        setHistory([]);
        setSecret("");
        setRoom(null);
        // go is in scope here; if not, you can wrap this in a setTimeout
        // or set a flag and redirect in another effect.
        // In your code it is in scope, so this is fine:
        // eslint-disable-next-line no-use-before-define
        go("home");
      } else {
        setInfo("Connection lost.");
      }
    },
    onQueueJoined: ({ mode }) => {
      setIsQueuing(true);
      go("queue");
    },
    onQueueMatched: ({ code, mode }) => {
      // room-update will arrive immediately after, but we can prefill
      setIsQueuing(false);
      setRoom((r) => r || { code, players: [], mode });
      go("lobby");
    },
    onQueueError: (msg) => setError(msg?.error || "Queue error"),
  });

  const leaveRoom = (force = false) => {
    if (!force) {
      requestLeave(); // if someone accidentally calls leaveRoom() without force
      return;
    }
    if (room?.code) sockRef.current?.emit("leave-room", { code: room.code });
    setHistory([]);
    setSecret("");
    setRoom(null);
    go("home");
  };

  const requestLeave = (message = "Leave this room?") => {
    setConfirm({
      open: true,
      message,
      onYes: () => {
        setConfirm((c) => ({ ...c, open: false }));
        leaveRoom(true);
      },
    });
  };

  const leaveRoomConfirm = () => {
    if (isQueuing) {
      actions.cancelQueue(); // leave queue immediately
      return true;
    }
    if (["lobby", "secret", "play"].includes(step)) {
      requestLeave();
      return false;
    }
    return true;
  };

  const { go: _go } = useNavigation(step, setStep, leaveRoomConfirm);

  const go = (next) => {
    if (["menu", "modes", "home"].includes(next)) {
      setInfo("");
      setError("");
      setCopied(false);
      setRoom(null);
      setHistory([]);
    }
    _go(next);
  };

  // actions for pages
  const actions = {
    setName: (n) => {
      setMe((m) => ({ ...m, name: n }));
      saveName(n);
    },
    setMode,
    setJoinCode,
    createRoom: () => {
      setError("");
      setInfo("");
      sockRef.current?.emit(
        "create-room",
        { name: me.name || "Player", mode },
        (res) => {
          if (res?.code) {
            go("lobby");
            setRoom({ code: res.code, players: [], mode });
          } else if (res?.error) setError(res.error);
        }
      );
    },
    joinRoom: () => {
      setError("");
      setInfo("");
      if (!joinCode) return;
      sockRef.current?.emit(
        "join-room",
        { code: joinCode, name: me.name || "Player" },
        (res) => {
          if (res?.error) setError(res.error);
          else go("lobby");
        }
      );
    },
    submitSecret: () => {
      if (!/^\d{4}$/.test(secret)) {
        setError("Secret must be exactly 4 digits.");
        return;
      }
      sockRef.current?.emit("set-secret", { code: room.code, secret });
      go("secret");
    },
    submitGuess: (g) => {
      if (!/^\d{4}$/.test(g)) {
        setError("Guess must be exactly 4 digits.");
        return;
      }
      sockRef.current?.emit("guess", { code: room.code, guess: g });
      tileRef.current?.clear?.();
    },
    resetRoom: () => sockRef.current?.emit("reset-room", { code: room.code }),
    playAgain: () => {
      if (!room?.code) return;
      sockRef.current?.emit("reset-room", { code: room.code });
    },
    leaveRoom: () => requestLeave(),
    copyRoomCode: () => {
      if (!room?.code) return;
      navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 800);
    },
    setSecret,
    tileRef,
    quickMatch: () => {
      console.log("quickMatch clicked");
      setError("");
      setInfo("");
      sockRef.current?.emit(
        "queue:join",
        { mode, name: me.name || "Player" },
        (res) => {
          if (res?.error) {
            setError(res.error);
          } else {
            setIsQueuing(true);
            go("queue"); // <- navigate immediately
          }
        }
      );
    },
  };

  useEffect(() => {
    const shouldLeave = () =>
      ["lobby", "secret", "play"].includes(step) && room?.code;

    let sent = false;
    const safeLeave = () => {
      if (sent || !shouldLeave()) return;
      try {
        // use the ref to the socket
        sockRef.current?.emit?.("leave-room", { code: room.code });
        sent = true;
      } catch {}
    };

    const onPageHide = () => safeLeave();
    const onBeforeUnload = () => safeLeave();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") safeLeave();
    };

    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [step, room, sockRef]); // remove `socket` from deps

  return (
    <div className="center">
      <div className="shell">
        <Header />
        {showRoomBadge && (
          <RoomBadge
            room={room}
            copied={copied}
            onCopy={actions.copyRoomCode}
          />
        )}

        {!!info && (
          <div className="card banner" style={{ color: "#93c5fd" }}>
            {info}
          </div>
        )}
        {!!error && (
          <div className="card banner" style={{ color: "#fb7185" }}>
            {error}
          </div>
        )}

        {step === "menu" && (
          <MenuPage name={me.name} setName={actions.setName} go={go} />
        )}
        {step === "modes" && (
          <ModesPage mode={mode} setMode={actions.setMode} go={go} />
        )}
        {step === "home" && (
          <HomePage
            joinCode={joinCode}
            setJoinCode={actions.setJoinCode}
            createRoom={actions.createRoom}
            joinRoom={actions.joinRoom}
            quickMatch={actions.quickMatch} // <— NEW
            go={go}
          />
        )}
        {step === "lobby" && (
          <LobbyPage
            room={room}
            myId={me.id}
            secret={secret}
            setSecret={actions.setSecret}
            submitSecret={actions.submitSecret}
            onLeaveClick={actions.leaveRoom}
          />
        )}
        {step === "secret" && <SecretPage onLeaveClick={actions.leaveRoom} />}
        {step === "single" && <SingleClassicPage go={go} />}
        {step === "play" && (
          <PlayPage
            room={room}
            iAmTurn={iAmTurn}
            myGuesses={history.filter((h) => h.by === me.id)}
            oppGuesses={history.filter((h) => h.by !== me.id)}
            submitGuess={actions.submitGuess}
            tileRef={actions.tileRef}
            onLeaveClick={actions.leaveRoom}
          />
        )}
        {step === "win" && (
          <WinPage
            iWon={iWon}
            myGuesses={history.filter((h) => h.by === me.id)}
            oppGuesses={history.filter((h) => h.by !== me.id)}
            playAgain={actions.playAgain}
            leaveRoom={actions.leaveRoom}
          />
        )}

        {/* One global confirm modal */}
        <ConfirmModal
          open={confirm.open}
          title="Leave room"
          message={confirm.message}
          confirmText="Leave"
          cancelText="Stay"
          onConfirm={confirm.onYes}
          onCancel={() => setConfirm((c) => ({ ...c, open: false }))}
        />
        {step === "queue" && (
          <QueuePage
            modeLabel={MODES[mode]?.label || mode}
            onCancel={actions.cancelQueue}
          />
        )}
      </div>
    </div>
  );
}

import { useEffect } from "react";

export default function useNavigation(step, setStep, leaveRoomConfirm) {
  const go = (next) => {
    setStep(next);
    try {
      window.history.pushState({ step: next }, "", "");
    } catch {}
  };

  useEffect(() => {
    try {
      window.history.replaceState({ step }, "", "");
    } catch {}
    const onPop = () => {
      if (!leaveRoomConfirm()) {
        try {
          window.history.pushState({ step }, "", "");
        } catch {}
        return;
      }
      if (step === "home") setStep("modes");
      else if (step === "modes") setStep("menu");
      else if (["lobby", "secret", "play"].includes(step))
        leaveRoomConfirm(true); // tell caller to leave
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [step, setStep, leaveRoomConfirm]);

  return { go };
}

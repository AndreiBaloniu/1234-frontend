// src/components/HowToModal.jsx
import RetroButton from "./RetroButton.jsx";
import { useEffect, useMemo, useState } from "react";

const SLIDES = [
  {
    key: "CLASSIC",
    title: "Classic (X/4 only)",
    body: [
      "Pick a 4-digit secret (digits can repeat).",
      "Take turns guessing the opponent’s secret.",
      "After each guess you see how many digits are correct and in the correct position (X/4).",
      "First to get 4/4 wins.",
    ],
  },
  {
    key: "REVEAL_POSITIONS",
    title: "Reveal Positions",
    body: [
      "Same as Classic, but feedback also shows a mask:",
      "● = digit correct & in the right position",
      "○ = not correct position",
      "Use the mask to narrow positions faster.",
    ],
  },
  {
    key: "REVEAL_DIGITS",
    title: "Reveal Digits",
    body: [
      "Same as Classic, but feedback lists which digits exist somewhere in the secret.",
      "Positions are still unknown—deduce by testing placements.",
    ],
  },
];

export default function HowToModal({
  open,
  initialIndex = 0,
  onClose,
  onDontShowAgain,
}) {
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    if (open) setIndex(initialIndex);
  }, [open, initialIndex]);

  const slide = useMemo(() => SLIDES[index], [index]);

  if (!open) return null;

  const next = () => setIndex((i) => (i + 1) % SLIDES.length);
  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="howto-title"
      >
        <div className="modal-header">
          <h3 id="howto-title">{slide.title}</h3>
        </div>

        <div className="modal-body">
          <ul className="howto-list">
            {slide.body.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>

          <div className="howto-dots">
            {SLIDES.map((s, i) => (
              <span
                key={s.key}
                className={`dot ${i === index ? "active" : ""}`}
                aria-label={s.title}
              />
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <RetroButton variant="back" onClick={prev}>
            Prev
          </RetroButton>
          <RetroButton onClick={next}>Next</RetroButton>
        </div>

        <div className="modal-footer">
          <label className="dont-show">
            <input
              type="checkbox"
              onChange={(e) => {
                if (e.target.checked) onDontShowAgain?.();
              }}
            />{" "}
            Don’t show again
          </label>
          <RetroButton variant="leave" onClick={onClose}>
            Close
          </RetroButton>
        </div>
      </div>
    </div>
  );
}

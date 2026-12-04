import { useCallback, useEffect, useState } from "react";

const WELCOME_STORAGE_KEY = "pawhope_welcomed";
const AUTO_CLOSE_MS = 3400;
const FADE_OUT_MS = 450;

/** Animated dog-and-cat welcome greeting shown once per browser session when opening the site. */
function WelcomeSplash() {
  const [visible, setVisible] = useState(() => {
    try {
      return !window.sessionStorage.getItem(WELCOME_STORAGE_KEY);
    } catch {
      return true;
    }
  });
  const [closing, setClosing] = useState(false);

  const dismiss = useCallback(() => {
    setClosing((alreadyClosing) => {
      if (alreadyClosing) return true;
      try {
        window.sessionStorage.setItem(WELCOME_STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors in private browsing modes.
      }
      return true;
    });
  }, []);

  useEffect(() => {
    if (!visible) return undefined;

    const autoTimer = setTimeout(dismiss, AUTO_CLOSE_MS);
    const handleKeyDown = (event) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(autoTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible, dismiss]);

  useEffect(() => {
    if (!closing) return undefined;
    const hideTimer = setTimeout(() => setVisible(false), FADE_OUT_MS);
    return () => clearTimeout(hideTimer);
  }, [closing]);

  if (!visible) return null;

  return (
    <div
      className={`welcome-overlay${closing ? " is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div className="welcome-card">
        <div className="welcome-pets" aria-hidden="true">
          {/* Animated Greeting Dog */}
          <svg
            className="pet-svg pet-dog"
            viewBox="0 0 140 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g className="dog-tail">
              <path
                d="M32 95 C14 84, 12 66, 22 58"
                stroke="#b87a4b"
                strokeWidth="9"
                strokeLinecap="round"
              />
            </g>
            <ellipse cx="68" cy="96" rx="34" ry="28" fill="#d99b66" />
            <ellipse cx="70" cy="100" rx="20" ry="18" fill="#f7e3cc" />
            {/* Floppy ears */}
            <ellipse
              cx="42"
              cy="56"
              rx="12"
              ry="22"
              transform="rotate(14 42 56)"
              fill="#9e6238"
            />
            <ellipse
              cx="94"
              cy="56"
              rx="12"
              ry="22"
              transform="rotate(-14 94 56)"
              fill="#9e6238"
            />
            {/* Head */}
            <circle cx="68" cy="54" r="28" fill="#d99b66" />
            <ellipse cx="68" cy="63" rx="15" ry="12" fill="#f7e3cc" />
            {/* Collar */}
            <rect x="46" y="76" width="44" height="8" rx="4" fill="#2e7d32" />
            <circle cx="68" cy="85" r="4" fill="#ffd54f" />
            {/* Eyes */}
            <g className="pet-eyes">
              <circle cx="57" cy="49" r="3.6" fill="#2b2118" />
              <circle cx="79" cy="49" r="3.6" fill="#2b2118" />
              <circle cx="58.2" cy="47.8" r="1.2" fill="#ffffff" />
              <circle cx="80.2" cy="47.8" r="1.2" fill="#ffffff" />
            </g>
            {/* Nose & Smile */}
            <ellipse cx="68" cy="58" rx="5.5" ry="4" fill="#2b2118" />
            <path
              d="M62 65 Q68 71 74 65"
              stroke="#2b2118"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Resting paw */}
            <ellipse cx="52" cy="120" rx="10" ry="6" fill="#f7e3cc" />
            {/* Waving paw */}
            <g className="dog-paw">
              <path
                d="M95 92 Q115 76 112 58"
                stroke="#d99b66"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle cx="112" cy="56" r="7" fill="#f7e3cc" />
            </g>
          </svg>

          <div className="welcome-heart">🐾</div>

          {/* Animated Greeting Cat */}
          <svg
            className="pet-svg pet-cat"
            viewBox="0 0 140 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g className="cat-tail">
              <path
                d="M104 102 C126 98, 130 70, 116 58"
                stroke="#e09f5a"
                strokeWidth="8"
                strokeLinecap="round"
              />
            </g>
            <ellipse cx="72" cy="98" rx="30" ry="26" fill="#f4b976" />
            <ellipse cx="70" cy="102" rx="17" ry="17" fill="#fff3e0" />
            {/* Pointy ears */}
            <polygon points="44,44 50,16 68,36" fill="#f4b976" />
            <polygon points="96,44 90,16 72,36" fill="#f4b976" />
            <polygon points="48,40 52,22 64,36" fill="#f8bbd0" />
            <polygon points="92,40 88,22 76,36" fill="#f8bbd0" />
            {/* Head */}
            <circle cx="70" cy="56" r="26" fill="#f4b976" />
            {/* Collar */}
            <rect x="50" y="77" width="40" height="7" rx="3.5" fill="#2e7d32" />
            <circle cx="70" cy="85" r="3.8" fill="#ffd54f" />
            {/* Eyes */}
            <g className="pet-eyes">
              <circle cx="59" cy="53" r="3.6" fill="#2b2118" />
              <circle cx="81" cy="53" r="3.6" fill="#2b2118" />
              <circle cx="60.2" cy="51.8" r="1.2" fill="#ffffff" />
              <circle cx="82.2" cy="51.8" r="1.2" fill="#ffffff" />
            </g>
            {/* Nose, Mouth & Whiskers */}
            <polygon points="67,59 73,59 70,63" fill="#e57373" />
            <path
              d="M64 65 Q67 69 70 65 Q73 69 76 65"
              stroke="#2b2118"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M40 56 L52 58 M40 63 L52 62 M100 56 L88 58 M100 63 L88 62"
              stroke="#8d6e63"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Resting paw */}
            <ellipse cx="86" cy="120" rx="9" ry="6" fill="#fff3e0" />
            {/* Waving paw */}
            <g className="cat-paw">
              <path
                d="M46 92 Q26 76 29 58"
                stroke="#f4b976"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <circle cx="29" cy="56" r="6.5" fill="#fff3e0" />
            </g>
          </svg>
        </div>

        <span className="page-eyebrow">STRAY ANIMAL RESCUE &amp; CARE</span>
        <h2 id="welcome-heading">
          Welcome to <em>PawHope!</em>
        </h2>
        <p>
          Thank you for visiting. Together, we bring food, shelter, and care to stray cats and dogs.
        </p>

        <button type="button" className="btn" onClick={dismiss}>
          Enter PawHope
        </button>

        <div className="welcome-progress" aria-hidden="true">
          <div className="welcome-progress-bar" />
        </div>
      </div>
    </div>
  );
}

export default WelcomeSplash;

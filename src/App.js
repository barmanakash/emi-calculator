import { useState } from "react";
import EmiCalculator from "./EmiCalculator";
import "./App.css";

function App() {
  const [spinning, setSpinning] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const spinLogo = () => {
    setShowHint(false); // the "Click here" hint disappears on the first click
    if (spinning) return; // let the current spin finish first
    // Respect "reduce motion": no spinning for those users
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setSpinning(true);
  };

  return (
    <div className="App">
      <header className="App-brand">
        <div className="App-logo-group">
          <div className="App-logo-pill">
            <button
              type="button"
              className={`App-logo-btn${spinning ? " spinning" : ""}`}
              onClick={spinLogo}
              onAnimationEnd={(e) => {
                if (e.target === e.currentTarget) setSpinning(false);
              }}
              title="Click to spin!"
              aria-label="Credit Samadhaan logo. Activate to spin it."
            >
              <img
                className="App-logo"
                src={`${process.env.PUBLIC_URL}/credit-samadhaan-logo.avif`}
                alt="Credit Samadhaan - We Fix Credit Score"
                draggable="false"
              />
            </button>
          </div>

          {/* Mouse-only nudge; keyboard users reach the logo button directly */}
          <span
            className={`App-hint${showHint ? "" : " App-hint-hidden"}`}
            aria-hidden="true"
            onClick={spinLogo}
          >
            <span className="App-hint-arrow">↑</span> Click here
          </span>
        </div>
      </header>

      <main className="App-main">
        <EmiCalculator />
      </main>
    </div>
  );
}

export default App;

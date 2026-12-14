import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Keep the same React tree when a phone is turned, including unfinished answers.
function Viewport() {
  const [wide, setWide] = useState(true);
  return (
    <div className={wide ? "screen-shell screen-wide" : "screen-shell"}>
      <button
        className="screen-toggle"
        onClick={() => setWide(!wide)}
        aria-label={wide ? "ვერტიკალური ხედი" : "ჰორიზონტალური ხედი"}
      >
        ↻ {wide ? "ვერტიკალურად" : "ჰორიზონტალურად"}
      </button>
      <App />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Viewport />
  </StrictMode>,
);

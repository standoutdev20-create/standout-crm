import { useState } from "react";
import { Download } from "lucide-react";
import { Sheet } from "./Sheet.jsx";

let promptEvent;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  promptEvent = e;
});
window.addEventListener("appinstalled", () => location.reload());
export function Install() {
  const [open, setOpen] = useState(false);
  if (navigator.standalone || matchMedia("(display-mode: standalone)").matches)
    return null;
  return (
    <>
      <button
        className="install"
        onClick={async () => {
          if (promptEvent) {
            let e = promptEvent;
            promptEvent = null;
            await e.prompt();
          } else setOpen(true);
        }}
      >
        <Download />
        Install app
      </button>
      {open && (
        <Sheet title="Add to Home Screen" close={() => setOpen(false)}>
          <h3>iPhone or iPad</h3>
          <p>
            Open this page in Safari. Tap Share, then Add to Home Screen. Enable
            Open as Web App if shown and tap Add.
          </p>
          <h3>Android</h3>
          <p>
            Open this page in Chrome. Tap the three-dot menu, then Add to Home
            screen and Install.
          </p>
          {!isSecureContext && <p>Open the HTTPS website to install.</p>}
        </Sheet>
      )}
    </>
  );
}

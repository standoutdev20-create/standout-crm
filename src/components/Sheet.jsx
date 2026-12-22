import React from "react";
import { useEffect } from "react";
import { X } from "lucide-react";
export function Sheet({ title, close, children }) {
  const ref = React.useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  function dismiss(e) {
    e.preventDefault();
    const el = ref.current;
    if (el.classList.contains("leaving")) return;
    el.classList.add("leaving");
    Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() => {
      if (el.isConnected) close();
    });
  }
  return (
    <dialog
      ref={ref}
      onCancel={dismiss}
      onClick={(e) => {
        if (e.target === ref.current) dismiss(e);
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={dismiss}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function Form({ save, children, label }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        try {
          await save(Object.fromEntries(new FormData(e.target)));
        } catch (err) {
          setError(err.message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        {busy ? (
          <span className="spinner" role="status" aria-label="Working" />
        ) : (
          label
        )}
      </button>
    </form>
  );
}
export function Field({ name, label, type = "text", icon: Icon, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <label>
      {label || <span className="adaptive-label">{props.placeholder}</span>}
      <span className="field">
        {Icon && <Icon />}
        <input
          aria-label={label || props.placeholder}
          name={name}
          type={show ? "text" : type}
          {...props}
        />
        {type === "password" && (
          <button
            type="button"
            aria-label="Toggle password visibility"
            onClick={() => setShow(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </span>
    </label>
  );
}
export function Select({ name, label, items, empty, ...props }) {
  return (
    <label>
      {label}
      <select name={name} {...props}>
        {empty && <option value="">{empty}</option>}
        {items.map((i) => (
          <option key={i.value} value={i.value}>
            {i.label}
          </option>
        ))}
      </select>
    </label>
  );
}

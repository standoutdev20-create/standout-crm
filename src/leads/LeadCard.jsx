import { Mail, MessageCircle, Phone, ChevronRight } from "lucide-react";
import { STATUSES, labelOf } from "../../constants.js";
import { initials, date } from "../lib/format.js";
export function Contact({ lead: l }) {
  let n = (l.phone || "").replace(/\D/g, "");
  return n ? (
    <div className="pair actions">
      <a href={"tel:" + l.phone.replace(/[^+\d]/g, "")}>
        <Phone />
        Call
      </a>
      <a
        href={"https://wa.me/" + (n.length === 10 ? "91" : "") + n}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle />
        WhatsApp
      </a>
    </div>
  ) : l.email ? (
    <a href={"mailto:" + l.email}>
      <Mail />
      {l.email}
    </a>
  ) : null;
}
export function LeadCard({ lead: l, open }) {
  const name = l.name || l.company || l.phone || l.email;
  return (
    <article className="card">
      <button onClick={() => open(l.id)}>
        <b className="avatar">{initials(name)}</b>
        <div>
          <strong>{name}</strong>
          <small>
            {[l.company !== name && l.company, l.city, l.memberName]
              .filter(Boolean)
              .join(" · ") ||
              l.phone ||
              l.email}
          </small>
        </div>
        <ChevronRight />
      </button>
      <div className="tags">
        <span className={l.status}>● {labelOf(STATUSES, l.status)}</span>
        {l.priority === "hot" && <span className="hot">Hot</span>}
        {l.nextFollowUpAt && <small>{date(l.nextFollowUpAt)}</small>}
      </div>
      <Contact lead={l} />
    </article>
  );
}

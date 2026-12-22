import React from "react";
import { useState } from "react";
import {
  Users,
  AlarmClock,
  ArrowRight,
  SlidersHorizontal,
  UserPlus,
  CalendarDays,
  Flame,
  CheckCheck,
  CircleAlert,
  ChevronRight,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { STATUSES } from "../../constants.js";
import { initials, day } from "../lib/format.js";

import { useData } from "../hooks/useData.js";
import { Sheet } from "../components/Sheet.jsx";
import { Loading } from "../components/Loading.jsx";
import { Results } from "../leads/Results.jsx";
import { useGo } from "../routing.js";
const defaults = [
  "Overview",
  "Next step",
  "Due now",
  "Pipeline",
  "Performance",
  "Not contacted yet",
];
export function DashboardPage({ user, version, open }) {
  const go = useGo();
  let { data: s, error } = useData("summary?" + day(), version);
  const pref = "layout." + user.id;
  const [layout, setLayout] = useState(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(pref));
        if (
          Array.isArray(saved) &&
          saved.length === defaults.length &&
          new Set(saved.map((item) => item.name)).size === defaults.length &&
          saved.every(
            (item) =>
              defaults.includes(item.name) && typeof item.on === "boolean",
          )
        )
          return saved;
      } catch {
        // Ignore unreadable preferences from older installations.
      }
      return defaults.map((name) => ({ name, on: true }));
    }),
    [edit, setEdit] = useState(null);
  if (!s) return error ? <p role="alert">{error}</p> : <Loading />;
  const waiting = s.statuses.new || 0,
    hour = new Date().getHours();
  const blocks = {
    Overview: (
      <div className="stats">
        {[
          [
            CircleAlert,
            "Overdue",
            s.overdue,
            () => go("follow", { followUp: "overdue" }),
          ],
          [CalendarDays, "Due today", s.today, () => go("follow")],
          [Flame, "Hot leads", s.hot, () => go("leads", { priority: "hot" })],
          [CheckCheck, "Done today", s.doneToday],
        ].map(([Icon, name, n, click]) => (
          <button key={name} disabled={!click} onClick={click}>
            <div className="row">
              <b>
                <Icon />
              </b>
              {click && <ChevronRight />}
            </div>
            <strong>{n}</strong>
            {name}
          </button>
        ))}
      </div>
    ),
    "Next step": (
      <article className="banner">
        <img src="./EV.png" />
        <h3>{waiting} leads waiting</h3>
        <p>
          {waiting
            ? "Reach out while the interest is fresh."
            : "Check your next follow-up."}
        </p>
        <button
          className="primary"
          onClick={() =>
            waiting ? go("leads", { status: "new" }) : go("follow")
          }
        >
          {waiting ? "Start calling" : "Follow-ups"}
          <ArrowRight />
        </button>
      </article>
    ),
    Pipeline: (
      <article>
        <h3>Pipeline</h3>
        {STATUSES.map(({ value, label }) => (
          <button
            className="row stage"
            key={value}
            onClick={() => go("leads", { status: value })}
          >
            {label}
            <progress max={s.total || 1} value={s.statuses[value] || 0} />
            {s.statuses[value] || 0}
          </button>
        ))}
      </article>
    ),
    Performance: (
      <article>
        <h3>Performance</h3>
        <p>
          {s.statuses.won || 0} won ·{" "}
          {s.total ? Math.round((100 * (s.statuses.won || 0)) / s.total) : 0}%
          of all leads
        </p>
        <h2>₹{s.wonValue.toLocaleString("en-IN")}</h2>Won value
        <p>{s.doneToday} activities logged today</p>
      </article>
    ),
  };
  for (let name of ["Due now", "Not contacted yet"]) {
    let due = name === "Due now",
      filter = due
        ? { followUp: s.overdue ? "overdue" : "today", sort: "followUp" }
        : { status: "new" };
    blocks[name] = (
      <article>
        <div className="row">
          <h3>{name}</h3>
          <button onClick={() => go(due ? "follow" : "leads", filter)}>
            See all <ChevronRight />
          </button>
        </div>
        <Results
          compact
          path={"leads?limit=2&" + day() + "&" + new URLSearchParams(filter)}
          version={version}
          open={open}
        />
      </article>
    );
  }
  return (
    <>
      <article className="hero">
        <img src="./Nz.png" />
        <button onClick={() => go("profile")}>
          <b className="avatar">{initials(user.name)}</b>
          <div>
            Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}
            <h2>{user.name.split(" ")[0]}</h2>
          </div>
        </button>
        <strong>{s.total}</strong>leads assigned to you
        <small>{user.teamName || user.company || "StandoutDev team"}</small>
      </article>
      <article className="quick">
        {[
          [UserPlus, "Add lead", () => open("add")],
          [Users, "My leads", () => go("leads")],
          [AlarmClock, "Follow-ups", () => go("follow")],
          [SlidersHorizontal, "Customise", () => setEdit(layout)],
        ].map(([Icon, label, click]) => (
          <button key={label} onClick={click}>
            <Icon />
            {label}
          </button>
        ))}
      </article>
      {layout
        .filter((i) => i.on)
        .map((i) => (
          <React.Fragment key={i.name}>{blocks[i.name]}</React.Fragment>
        ))}
      {edit && (
        <Sheet title="Customise dashboard" close={() => setEdit(null)}>
          {edit.map(({ name, on }, i) => (
            <div className="row order" key={name}>
              {name}
              {[-1, 1].map((dir) => (
                <button
                  key={dir}
                  aria-label={dir < 0 ? "Move up" : "Move down"}
                  disabled={!edit[i + dir]}
                  onClick={() => {
                    let a = [...edit];
                    a.splice(i + dir, 0, ...a.splice(i, 1));
                    setEdit(a);
                  }}
                >
                  {dir < 0 ? <ArrowUp /> : <ArrowDown />}
                </button>
              ))}
              <input
                type="checkbox"
                checked={on}
                onChange={() =>
                  setEdit(
                    edit.map((x) => (x.name === name ? { name, on: !on } : x)),
                  )
                }
              />
            </div>
          ))}
          <div className="pair">
            <button
              onClick={() =>
                setEdit(defaults.map((name) => ({ name, on: true })))
              }
            >
              Reset
            </button>
            <button
              className="primary"
              onClick={() => {
                localStorage[pref] = JSON.stringify(edit);
                setLayout(edit);
                setEdit(null);
              }}
            >
              Done
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}

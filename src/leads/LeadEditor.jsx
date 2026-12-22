import {
  STATUSES,
  PRIORITIES,
  INTERACTIONS,
  OUTCOMES,
  labelOf,
} from "../../constants.js";
import { date, local, members } from "../lib/format.js";
import { api } from "../lib/api.js";
import { useData } from "../hooks/useData.js";
import { Form, Field, Select } from "../components/Form.jsx";
import { Sheet } from "../components/Sheet.jsx";
import { Contact } from "./LeadCard.jsx";
import { FollowPicker } from "./FollowPicker.jsx";
export function LeadEditor({ id, close, refresh, team }) {
  const add = id === "add",
    path = "leads/" + id;
  const { data, error } = useData(add ? null : path, 0);
  const l = data?.lead || {};
  return (
    <Sheet title={add ? "Add lead" : "Lead details"} close={close}>
      {!add && !data ? (
        <p>{error || "Loading…"}</p>
      ) : (
        <>
          {!add && (
            <>
              <h3>{l.name || l.company || l.phone}</h3>
              <Contact lead={l} />
              {l.extra?.map((x, i) => (
                <p key={i}>
                  {x.label} · {x.value}
                </p>
              ))}
            </>
          )}
          <Form
            label={add ? "Add lead" : "Save changes"}
            save={async (d) => {
              if (add) {
                await api("leads", d);
              } else {
                let { type, note, outcome, followDate, followTime, ...fields } =
                  d;
                if (Boolean(followDate) !== Boolean(followTime))
                  throw Error("Choose both a date and a time, or clear both.");
                fields.nextFollowUpAt = followDate
                  ? followDate + "T" + followTime
                  : "";
                if (type || note || outcome)
                  fields.interaction = {
                    type: type || (outcome ? "call" : "note"),
                    note,
                    outcome,
                  };
                if (fields.nextFollowUpAt === local(l.nextFollowUpAt))
                  delete fields.nextFollowUpAt;
                else
                  fields.nextFollowUpAt = fields.nextFollowUpAt
                    ? new Date(fields.nextFollowUpAt).toISOString()
                    : null;
                for (let k of Object.keys(fields))
                  if (fields[k] === String(l[k] ?? "")) delete fields[k];
                if (Object.keys(fields).length)
                  await api(path, fields, "PATCH");
              }
              close();
              refresh();
            }}
          >
            {!add && (
              <>
                <Select
                  name="status"
                  label="Status"
                  items={STATUSES}
                  defaultValue={l.status}
                />
                <FollowPicker value={local(l.nextFollowUpAt)} />
                <div className="pair">
                  <Select
                    name="type"
                    label="Log activity"
                    empty="No activity"
                    items={INTERACTIONS}
                  />
                  <Select
                    name="outcome"
                    label="Outcome"
                    empty="Optional"
                    items={OUTCOMES}
                  />
                </div>
                <textarea
                  name="note"
                  placeholder="Add a note…"
                  maxLength={2000}
                />
              </>
            )}
            <div className="pair">
              <Select
                label="Priority"
                name="priority"
                items={PRIORITIES}
                defaultValue={l.priority || "warm"}
              />
              <Field
                label="Value (₹)"
                name="value"
                type="number"
                min="0"
                step="any"
                defaultValue={l.value}
              />
            </div>
            <details open={add}>
              <summary>Contact information</summary>
              {["name", "phone", "email", "company", "city", "source"].map(
                (k) => (
                  <Field
                    name={k}
                    key={k}
                    label={k}
                    type={
                      k === "phone" ? "tel" : k === "email" ? "email" : "text"
                    }
                    defaultValue={l[k]}
                  />
                ),
              )}
            </details>
          </Form>
          {!add && team?.team && (
            <Form
              label="Update assignment"
              save={async (d) => {
                await api("team/assign", {
                  leadIds: [id],
                  memberIds: d.member ? [d.member] : [],
                });
                close();
                refresh();
              }}
            >
              <Select
                name="member"
                defaultValue={l.memberId || ""}
                label="Assigned to"
                empty="Me"
                items={members({
                  members: team.members.filter(
                    (m) => m.active || m.id === l.memberId,
                  ),
                })}
              />
            </Form>
          )}
          {data && (
            <>
              <h3>Activity history</h3>
              {data.activities.map((a, i) => (
                <p key={i}>
                  <small>
                    {date(a.at)} · {a.type} {labelOf(OUTCOMES, a.outcome)}
                  </small>
                  {a.text}
                </p>
              ))}
            </>
          )}
        </>
      )}
    </Sheet>
  );
}

import { useState } from "react";
import { LogOut } from "lucide-react";
import { initials } from "../lib/format.js";
import { saveToken, logout } from "../lib/session";
import { api } from "../lib/api.js";
import { Form, Field } from "../components/Form.jsx";
import { Install } from "../components/Install.jsx";
export function ProfilePage({ user: u, team, refresh }) {
  let [msg, setMessage] = useState("");
  return (
    <>
      <article className="banner">
        <b className="avatar">{initials(u.name)}</b>
        <h2>{u.name}</h2>
        {u.role} · {u.email} {u.phone}
      </article>
      <Install />
      {team && (
        <article>
          <h2>{team.team?.name || "My team"}</h2>
          {team.team ? (
            <>
              <p>Team code · {team.team.code}</p>
              {team.members.map((m) => (
                <p key={m.id}>
                  {m.name} · {m.email}
                </p>
              ))}
              <Form
                label="Add member"
                save={async (d) => {
                  await api("team/members", d);
                  refresh();
                }}
                key={team.members.length}
              >
                <Field name="name" label="Member name" required />
                <Field name="email" label="Email" type="email" required />
                <Field
                  name="password"
                  label="Initial password"
                  type="password"
                  minLength={8}
                  required
                />
              </Form>
            </>
          ) : (
            <Form
              label="Create team"
              save={async (d) => {
                await api("team", d);
                refresh();
              }}
            >
              <Field name="name" label="Team name" required />
            </Form>
          )}
        </article>
      )}
      <article>
        <h2>Change password</h2>
        <Form
          key={msg}
          label="Update password"
          save={async (d) => {
            setMessage("");
            if (d.newPassword !== d.confirm)
              throw Error("Passwords must match.");
            saveToken((await api("me", d, "PATCH")).token);
            setMessage("Password updated.");
          }}
        >
          {["Current password", "New password", "Confirm password"].map(
            (label, i) => (
              <Field
                key={i}
                label={label}
                name={["currentPassword", "newPassword", "confirm"][i]}
                type="password"
                minLength={i ? 8 : 1}
                required
              />
            ),
          )}
        </Form>
        {msg}
      </article>
      <button className="danger" onClick={logout}>
        <LogOut />
        Sign out
      </button>
    </>
  );
}

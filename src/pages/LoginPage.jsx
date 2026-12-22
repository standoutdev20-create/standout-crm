import { useState } from "react";
import { Users, Mail, Lock, ArrowRight, MessageCircle } from "lucide-react";
import { saveToken } from "../lib/session";
import { api } from "../lib/api.js";
import { Form, Field } from "../components/Form.jsx";
import { Install } from "../components/Install.jsx";
import { brand } from "../components/Brand.jsx";
export function LoginPage() {
  const [role, setRole] = useState("employee"),
    employee = role === "employee";
  return (
    <div className="login">
      <header>
        <div className="montage" aria-hidden="true">
          {["y5 Kd oD jB rc", "jB rc y5 Kd oD"].map((row) => (
            <div className="reel" key={row}>
              {[0, 1].map((copy) => (
                <div className="strip" key={copy}>
                  {row.split(" ").map((name) => (
                    <img
                      key={name}
                      src={"./" + name + ".jpg"}
                      alt=""
                      draggable="false"
                    />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="row">
          {brand}
          <Install />
        </div>
        <div key={role} className="intro">
          <h1>
            {employee ? (
              <>
                Every lead.
                <br />
                One dashboard.
              </>
            ) : (
              <>
                Watch your
                <br />
                business grow.
              </>
            )}
          </h1>
          <p>
            {employee
              ? "Track, follow up and convert, all in one place."
              : "See your leads and where each one stands."}
          </p>
        </div>
      </header>
      <section>
        <article>
          <h2>Sign in</h2>
          <div className="tabs" style={{ "--index": employee ? 0 : 1 }}>
            {["employee", "customer"].map((r) => (
              <button
                key={r}
                className={role === r ? "primary" : ""}
                onClick={() => setRole(r)}
              >
                {r}
              </button>
            ))}
          </div>
          <Form
            key={role}
            label={
              <>
                <ArrowRight />
                Sign in as {role}
              </>
            }
            save={async (data) => {
              let res = await api("login", { role, ...data });
              saveToken(res.token);
            }}
          >
            <Field
              name="email"
              icon={Mail}
              placeholder="Email address"
              type="email"
              autoComplete="username"
              required
            />
            <Field
              name="password"
              icon={Lock}
              placeholder="Password"
              type="password"
              autoComplete="current-password"
              required
            />
            {employee && (
              <div>
                <Field
                  name="teamCode"
                  icon={Users}
                  placeholder="Team code (optional)"
                />
                <small>StandoutDev employees can leave this empty.</small>
              </div>
            )}
          </Form>
          <p>Forgot your password? Ask your admin to reset it.</p>
          <div className="divider">New to StandoutDev?</div>
          <a
            className="request"
            href={
              "https://wa.me/918180050683?text=" +
              encodeURIComponent(
                "Hello, I would like to request a Lead Manager " +
                  role +
                  " account.",
              )
            }
          >
            <MessageCircle />
            Request an account
          </a>
        </article>
      </section>
    </div>
  );
}

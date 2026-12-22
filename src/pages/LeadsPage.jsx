import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Search } from "lucide-react";
import { STATUSES, PRIORITIES } from "../../constants.js";
import { day, members } from "../lib/format.js";

import { Form, Select } from "../components/Form.jsx";
import { Sheet } from "../components/Sheet.jsx";
import { Results } from "../leads/Results.jsx";
import { useGo } from "../routing.js";
export function LeadsPage({ follow, version, open, team }) {
  const go = useGo();
  const [searchParams, setSearchParams] = useSearchParams();
  const params = Object.fromEntries(searchParams);
  const [query, setQuery] = useState(params.q || ""),
    [filters, setFilters] = useState(false);
  const update = (patch) => {
    let p = { ...params, ...patch };
    delete p.page;
    setSearchParams(p);
  };
  useEffect(() => setQuery(params.q || ""), [params.q]);
  useEffect(() => {
    if (query !== (params.q || "")) {
      let id = setTimeout(() => {
        let p = { ...params, q: query };
        delete p.page;
        setSearchParams(p, { replace: true });
      }, 300);
      return () => clearTimeout(id);
    }
  }, [query, searchParams]);
  let search = { ...params };
  if (search.priority === "hot" && !search.status) search.active = "1";
  if (follow) {
    search.followUp ||= "today";
    search.sort = "followUp";
  }
  return (
    <>
      <h1>{follow ? "Follow-ups" : "My leads"}</h1>
      {follow ? (
        <div
          className="tabs"
          style={{
            "--count": 3,
            "--index": ["overdue", "today", "upcoming"].indexOf(
              search.followUp,
            ),
          }}
        >
          {["overdue", "today", "upcoming"].map((t) => (
            <button
              className={search.followUp === t ? "primary" : ""}
              key={t}
              onClick={() => update({ followUp: t })}
            >
              {t}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="row search-row">
            <span className="field">
              <Search />
              <input
                type="search"
                aria-label="Search leads"
                placeholder="Search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </span>
            <button
              aria-label="Filter leads"
              className="filter"
              onClick={() => setFilters(true)}
            >
              <SlidersHorizontal />
              <span>{params.priority || "Filters"}</span>
            </button>
          </div>
          <div className="chips">
            {[{ value: "", label: "All" }, ...STATUSES].map((s) => (
              <button
                key={s.value}
                className={(params.status || "") === s.value ? "primary" : ""}
                onClick={() => update({ status: s.value })}
              >
                {s.label}
              </button>
            ))}
          </div>
        </>
      )}
      {filters && (
        <Sheet title="Filter leads" close={() => setFilters(false)}>
          <Form
            label="Apply filters"
            save={(d) => {
              setFilters(false);
              update(d);
            }}
          >
            <Select
              name="priority"
              items={PRIORITIES}
              label="Priority"
              defaultValue={params.priority}
              empty="All priorities"
            />
            <Select
              name="sort"
              label="Sort by"
              defaultValue={params.sort}
              items={["recent", "updated", "name"].map((value, i) => ({
                value,
                label: ["Newest first", "Recently updated", "Name"][i],
              }))}
            />
            {team?.team && (
              <Select
                label="Assigned to"
                name="member"
                defaultValue={params.member}
                empty="Everyone"
                items={[{ value: "none", label: "Me" }, ...members(team)]}
              />
            )}
          </Form>
          <button
            onClick={() => {
              setQuery("");
              setFilters(false);
              go("leads");
            }}
          >
            Clear all
          </button>
        </Sheet>
      )}
      <Results
        path={"leads?" + day() + "&" + new URLSearchParams(search)}
        version={version}
        open={open}
      />
    </>
  );
}

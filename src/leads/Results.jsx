import { useNavigate } from "react-router-dom";

import { useData } from "../hooks/useData.js";
import { LeadCard } from "./LeadCard.jsx";
import { Loading } from "../components/Loading.jsx";
export function Results({ path, version, open, compact = false }) {
  const { data, error } = useData(path, version);
  if (!data)
    return error ? (
      <p role="alert">{error}</p>
    ) : (
      <Loading count={compact ? 1 : 3} />
    );
  return (
    <>
      {!compact && (
        <small>
          {data.total} {data.total === 1 ? "lead" : "leads"}
        </small>
      )}
      <div className="cards">
        {data.items.map((l) => (
          <LeadCard key={l.id} lead={l} open={open} />
        ))}
      </div>
      {!data.total && (
        <center>
          <img width="125" src="./Nz.png" />
          <p>{compact ? "You’re all caught up." : "No matching leads."}</p>
        </center>
      )}
      {!compact && data.pages > 1 && <Pager {...data} />}
    </>
  );
}
function Pager({ page, pages }) {
  const navigate = useNavigate();
  const set = (p) => {
    let u = new URL(location.href);
    u.searchParams.set("page", p);
    navigate(u.search);
  };
  return (
    <div className="row">
      <button disabled={page === 1} onClick={() => set(page - 1)}>
        Previous
      </button>
      {page} / {pages}
      <button disabled={page >= pages} onClick={() => set(page + 1)}>
        Next
      </button>
    </div>
  );
}

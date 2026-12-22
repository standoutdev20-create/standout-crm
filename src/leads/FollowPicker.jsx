import { useState } from "react";

import { Field } from "../components/Form.jsx";
export function FollowPicker({ value }) {
  const [day, time] = value.split("T");
  const [when, setWhen] = useState({ followDate: day, followTime: time || "" });
  const update = (e) => setWhen({ ...when, [e.target.name]: e.target.value });
  return (
    <fieldset className="schedule">
      <legend>Next follow-up</legend>
      <div className="pair">
        <Field
          name="followDate"
          type="date"
          label="Date"
          value={when.followDate}
          onChange={update}
        />
        <Field
          name="followTime"
          type="time"
          label="Time"
          value={when.followTime}
          onChange={update}
        />
      </div>
      {(when.followDate || when.followTime) && (
        <button
          type="button"
          onClick={() => setWhen({ followDate: "", followTime: "" })}
        >
          Clear follow-up
        </button>
      )}
    </fieldset>
  );
}

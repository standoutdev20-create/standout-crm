// Shared by the admin UI and the APIs. The mobile app keeps a matching copy in
// standout-mobile/src/constants.js — update both together.
export const STATUSES = [
  {
    value: "new",
    label: "New",
    className: "bg-blue-50 text-blue-700 ring-blue-200",
    bar: "bg-blue-500",
  },
  {
    value: "contacted",
    label: "Contacted",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    bar: "bg-amber-500",
  },
  {
    value: "interested",
    label: "Interested",
    className: "bg-violet-50 text-violet-700 ring-violet-200",
    bar: "bg-violet-500",
  },
  {
    value: "follow_up",
    label: "Follow-up",
    className: "bg-orange-50 text-orange-700 ring-orange-200",
    bar: "bg-orange-500",
  },
  {
    value: "proposal",
    label: "Proposal sent",
    className: "bg-cyan-50 text-cyan-700 ring-cyan-200",
    bar: "bg-cyan-500",
  },
  {
    value: "won",
    label: "Won",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    bar: "bg-emerald-500",
  },
  {
    value: "lost",
    label: "Lost",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
    bar: "bg-slate-400",
  },
];

export const CLOSED_STATUSES = ["won", "lost"];

export const PRIORITIES = [
  {
    value: "hot",
    label: "Hot",
    className: "bg-red-50 text-red-700 ring-red-200",
  },
  {
    value: "warm",
    label: "Warm",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  {
    value: "cold",
    label: "Cold",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
];

// Interactions a person can log by hand.
export const INTERACTIONS = [
  { value: "call", label: "Call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "sms", label: "SMS" },
  { value: "email", label: "Email" },
  { value: "meeting", label: "Meeting" },
  { value: "note", label: "Note" },
];

export const OUTCOMES = [
  { value: "connected", label: "Connected" },
  { value: "no_answer", label: "No answer" },
  { value: "busy", label: "Busy" },
  { value: "switched_off", label: "Switched off" },
  { value: "callback", label: "Asked to call back" },
  { value: "wrong_number", label: "Wrong number" },
];

export const USER_ROLES = [
  { value: "employee", label: "Employee" },
  { value: "customer", label: "Customer" },
];

export const MAX_IMPORT_ROWS = 10000;

export const labelOf = (list, value) =>
  list.find((item) => item.value === value)?.label || value || "";

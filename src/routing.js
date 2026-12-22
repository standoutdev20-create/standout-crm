import { useNavigate } from "react-router-dom";
export const paths = {
  home: "/dashboard",
  leads: "/dashboard/leads",
  follow: "/dashboard/follow-ups",
  profile: "/dashboard/profile",
};
export function useGo() {
  const navigate = useNavigate();
  return (view, params = {}) =>
    navigate({
      pathname: paths[view],
      search: new URLSearchParams(params).toString(),
    });
}

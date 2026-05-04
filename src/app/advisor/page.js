import { redirect } from "next/navigation";
import { AUTH_DASHBOARD_PATH } from "@/lib/auth/redirects";

export default function AdvisorPage() {
  redirect(AUTH_DASHBOARD_PATH);
}

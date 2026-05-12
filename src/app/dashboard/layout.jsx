// app/dashboard/layout.jsx

import { redirect } from "next/navigation";
import { AuthProvider } from "@/context/AuthUserContext";
import { AuthadvisorProvider } from "@/context/AuthAdvisorContext";
import { getUser } from "@/lib/auth/Getuser";

export default async function DashboardLayout({ children }) {
  const sessionUser = await getUser();

  if (!sessionUser?.id) {
    redirect("/");
  }

  return (
    <AuthProvider>
      <AuthadvisorProvider>{children}</AuthadvisorProvider>
    </AuthProvider>
  );
}

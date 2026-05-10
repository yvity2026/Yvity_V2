import "../globals.css";
import AppShell from "../components/layout/Sidebar";
import { SidebarProvider } from "@/context/SidebarContext";
import { ModalProvider } from "@/context/ModalContext";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthUserContext";
import { AuthadvisorProvider } from "@/context/AuthAdvisorContext";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/Getuser";
import { createAdminClient } from "@/lib/supabase/server";

export const metadata = {
  title: "YVITY",
  description: "Credibility that Connects",
};

export default async function AdvisorLayout({ children }) {
  const sessionUser = await getUser();

  if (!sessionUser?.id) {
    redirect("/");
  }

  const supabase = createAdminClient();
  const { data: advisorUser } = await supabase
    .from("users")
    .select("id, roles")
    .eq("id", sessionUser.id)
    .maybeSingle();

  let roles = advisorUser?.roles;

  if (typeof roles === "string") {
    try {
      roles = JSON.parse(roles);
    } catch {
      roles = [];
    }
  }

  if (!advisorUser?.id || !Array.isArray(roles) || !roles.includes("advisor")) {
    redirect("/dashboard");
  }

  const { data: advisorProfile } = await supabase
    .from("advisor_profiles")
    .select("account_status")
    .eq("advisor_id", advisorUser.id)
    .maybeSingle();

  if (advisorProfile?.account_status !== "active") {
    redirect("/dashboard");
  }

  return (
    <AuthProvider>
      <AuthadvisorProvider>
        <ModalProvider>
          <SidebarProvider>
            <AppShell>
              <main className="flex-1 flex flex-col">
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 3000,
                    style: {
                      zIndex: 99999,
                    },
                  }}
                />
                {children}
              </main>
            </AppShell>
          </SidebarProvider>
        </ModalProvider>
        </AuthadvisorProvider>
      </AuthProvider>
  );
}

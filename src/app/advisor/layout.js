import "../globals.css";
import AppShell from "../components/layout/Sidebar";
import { SidebarProvider } from "@/context/SidebarContext";
import { ModalProvider } from "@/context/ModalContext";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthUserContext";
import { AuthadvisorProvider } from "@/context/AuthAdvisorContext";
import { redirect } from "next/navigation";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";

export const metadata = {
  title: "YVITY",
  description: "Credibility that Connects",
};

export default async function RootLayout({ children }) {
  const advisorUser = await ValidateAdvisor();

  if (!advisorUser?.id) {
    redirect("/");
  }

  const supabase = createAdminClient();
  const { data: advisorProfile } = await supabase
    .from("advisor_profiles")
    .select("account_status")
    .eq("advisor_id", advisorUser.id)
    .maybeSingle();

  if (advisorProfile?.account_status !== "active") {
    redirect("/dashboard");
  }

  return (
    <html
      lang="en"
      className={`h-full antialiased`}
    >
      <body className="min-h-full max-w-384 mx-auto flex flex-col font-poppins">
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
      </body>
    </html>
  );
}

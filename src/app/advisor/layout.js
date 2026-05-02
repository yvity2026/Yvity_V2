import "../globals.css";
import AppShell from "../components/layout/Sidebar";
import { SidebarProvider } from "@/context/SidebarContext";
import { ModalProvider } from "@/context/ModalContext";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthUserContext";
import { AuthadvisorProvider } from "@/context/AuthAdvisorContext";

export const metadata = {
  title: "YVITY",
  description: "Credibility that Connects",
};

export default function RootLayout({ children }) {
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

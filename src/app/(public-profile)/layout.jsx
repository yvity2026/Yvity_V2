import { AuthProvider } from "@/context/AuthUserContext";
import { AuthadvisorProvider } from "@/context/AuthAdvisorContext";

export default function PublicProfileLayout({ children }) {
  return (
    <AuthProvider>
      <AuthadvisorProvider>{children}</AuthadvisorProvider>
    </AuthProvider>
  );
}

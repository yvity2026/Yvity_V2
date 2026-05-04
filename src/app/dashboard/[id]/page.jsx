import { redirect } from "next/navigation";

export default async function DashboardPublicProfileRedirect({ params }) {
  const { id } = await params;

  redirect(`/${id}`);
}

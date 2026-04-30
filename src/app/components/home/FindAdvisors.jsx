import { connection } from "next/server";
import { getPublicAdvisors } from "@/lib/advisors";
import FindAdvisorsClient from "./FindAdvisorsClient";

export default async function FindAdvisors({ advisors }) {
  if (advisors) {
    return <FindAdvisorsClient advisors={advisors} />;
  }

  await connection();

  try {
    const publicAdvisors = await getPublicAdvisors();

    return <FindAdvisorsClient advisors={publicAdvisors} />;
  } catch (error) {
    console.error("Failed to render public advisors", error);

    return <FindAdvisorsClient advisors={[]} />;
  }
}

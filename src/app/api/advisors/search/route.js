import { searchPublicAdvisors } from "@/lib/advisors";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  try {
    const advisors = await searchPublicAdvisors({
      city: searchParams.get("city"),
      // state: searchParams.get("state"),
      service: searchParams.get("service"),
      name: searchParams.get("name"),
    });

    return Response.json({ advisors });
  } catch (error) {
    console.error("Advisor search failed", error);

    return Response.json(
      { error: "Failed to search advisors" },
      { status: 500 }
    );
  }
}

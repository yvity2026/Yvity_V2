import { routeUnavailable } from "@/app/api/_routeUnavailable";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return routeUnavailable();
}

export async function POST() {
  return routeUnavailable();
}

export async function PUT() {
  return routeUnavailable();
}

export async function PATCH() {
  return routeUnavailable();
}

export async function DELETE() {
  return routeUnavailable();
}

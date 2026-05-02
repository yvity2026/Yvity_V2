import { NextResponse } from "next/server";

export function routeUnavailable() {
  return NextResponse.json(
    {
      success: false,
      message: "This endpoint needs to be restored after the app route migration",
    },
    { status: 501 },
  );
}

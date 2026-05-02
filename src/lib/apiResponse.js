import { NextResponse } from "next/server";

export function apiResponse(
  message = "Success",
  success = false,
  statusCode = success ? 200 : 400,
  data = "",
  error = "",
) {
  if (message && typeof message === "object") {
    const body = message;
    const responseStatus = body.statusCode || (body.success === false ? 400 : 200);

    return NextResponse.json(body, { status: responseStatus });
  }

  const errorMessage =
    typeof error === "string" ? error : error?.message || "Unknown error";

  return NextResponse.json(
    {
      message,
      success,
      statusCode,
      data,
      error: errorMessage,
    },
    { status: statusCode },
  );
}

import { completeValidation } from "@/lib/auth/completeValidation";

export async function GET(request) {
  return completeValidation(request);
}

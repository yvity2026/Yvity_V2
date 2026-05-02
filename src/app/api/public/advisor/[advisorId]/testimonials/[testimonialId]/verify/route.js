import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const userland = require(path.join(process.cwd(), ".next/server/app/advisor/api/public/advisor/[advisorId]/testimonials/[testimonialId]/verify/route.js")).routeModule.userland;

export const GET = userland.GET;
export const POST = userland.POST;
export const PUT = userland.PUT;
export const PATCH = userland.PATCH;
export const DELETE = userland.DELETE;
export const HEAD = userland.HEAD;
export const OPTIONS = userland.OPTIONS;

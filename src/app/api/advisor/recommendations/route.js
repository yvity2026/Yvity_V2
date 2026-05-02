import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const userland = require(path.join(process.cwd(), ".next/server/app/advisor/api/advisor/recommendations/route.js")).routeModule.userland;

export const GET = userland.GET;
export const POST = userland.POST;

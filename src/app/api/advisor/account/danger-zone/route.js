import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const userland = require(path.join(process.cwd(), ".next/server/app/advisor/api/advisor/account/danger-zone/route.js")).routeModule.userland;

export const PATCH = userland.PATCH;
export const POST = userland.POST;
export const runtime = userland.runtime;

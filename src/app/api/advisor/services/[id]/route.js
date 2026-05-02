import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const userland = require(path.join(process.cwd(), ".next/server/app/advisor/api/advisor/services/[id]/route.js")).routeModule.userland;

export const DELETE = userland.DELETE;
export const PUT = userland.PUT;

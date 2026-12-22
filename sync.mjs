import { cp, access } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
const website =
  process.env.STANDOUT_SITE || join(homedir(), "Desktop", "standout-website");
await access(join(website, "app/api/mobile/login/route.js"));
await cp("dist", join(website, "public/leads"), { recursive: true });

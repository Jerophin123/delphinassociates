#!/usr/bin/env node
/**
 * Runs Next on every network interface and prints the addresses other devices
 * on the same Wi-Fi/LAN can open (Next itself only prints http://0.0.0.0:3000).
 *
 *   node scripts/lan.mjs dev      -> next dev   -H 0.0.0.0
 *   node scripts/lan.mjs start    -> next start -H 0.0.0.0   (after `npm run build`)
 *
 * Extra args pass through to Next, e.g. `npm run dev -- -p 4000`.
 */
import { spawn } from "node:child_process";
import { networkInterfaces } from "node:os";
import { createRequire } from "node:module";

const [mode = "dev", ...rest] = process.argv.slice(2);
const portFlag = rest.findIndex((a) => a === "-p" || a === "--port");
const port = portFlag >= 0 ? rest[portFlag + 1] : process.env.PORT || "3000";

// Virtual adapters (VMs, VPNs, Docker, WSL) aren't reachable from a phone on the Wi-Fi.
const VIRTUAL = /vmware|virtualbox|vethernet|hyper-v|wsl|docker|zerotier|tailscale|hamachi|loopback|vpn|tap|tun/i;

const lan = [];
const other = [];
for (const [name, addrs] of Object.entries(networkInterfaces())) {
  for (const a of addrs ?? []) {
    if (a.family !== "IPv4" || a.internal) continue;
    (VIRTUAL.test(name) ? other : lan).push({ name, url: `http://${a.address}:${port}` });
  }
}

const gold = (s) => `\x1b[38;2;231;174;48m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;
console.log("");
console.log(gold("  Delphin Associates — local network"));
console.log(`  This computer:  http://localhost:${port}`);
if (lan.length) for (const l of lan) console.log(`  On your Wi-Fi:  ${gold(l.url)}  ${dim(`(${l.name})`)}`);
else console.log(dim("  No Wi-Fi/LAN address found — is this computer connected to a network?"));
for (const o of other) console.log(dim(`  Also:           ${o.url}  (${o.name})`));
console.log(dim("  Open the Wi-Fi address on a phone or laptop connected to the same network."));
console.log("");

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, mode, "-H", "0.0.0.0", ...rest], { stdio: "inherit" });
child.on("exit", (code, signal) => (signal ? process.kill(process.pid, signal) : process.exit(code ?? 0)));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));

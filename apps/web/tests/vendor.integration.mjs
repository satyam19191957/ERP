import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import process from "node:process";
import { URL } from "node:url";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { createServer } from "vite";

const password = randomUUID();
const docker = (...args) =>
  execFileSync("docker", args, {
    encoding: "utf8",
    env: { ...process.env, POSTGRES_PASSWORD: password },
  }).trim();
const container = docker(
  "run",
  "--rm",
  "-d",
  "-e",
  "POSTGRES_PASSWORD",
  "-p",
  "127.0.0.1::5432",
  "postgres:16-alpine",
);
let app, vite;
try {
  const port = docker("port", container, "5432/tcp").split(":").at(-1);
  process.env.DATABASE_URL =
    "postgresql://postgres:" + password + "@127.0.0.1:" + port + "/postgres";
  for (let n = 0; n < 60; n++) {
    if (
      docker(
        "exec",
        container,
        "sh",
        "-c",
        "pg_isready -h 127.0.0.1 -U postgres || true",
      ).includes("accepting connections")
    )
      break;
    await wait(1000);
  }
  const migration = readFileSync(
    "../api/prisma/migrations/20261221080412_create_vendor_management/migration.sql",
    "utf8",
  );
  const fixtures = `INSERT INTO "PaymentTerm" ("id","code","name","dueDays") VALUES ('term','net_30','Net 30',30);
INSERT INTO "Account" ("id","code","name","type") VALUES ('ap','AP','Accounts payable','LIABILITY');`;
  execFileSync(
    "docker",
    [
      "exec",
      "-i",
      container,
      "psql",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "postgres",
    ],
    { input: migration + "\n" + fixtures },
  );
  const apiRequire = createRequire(
    new URL("../../api/package.json", import.meta.url),
  );
  const { NestFactory } = apiRequire("@nestjs/core");
  const { ValidationPipe } = apiRequire("@nestjs/common");
  const { AppModule, ObserveInstrument } =
    await import("../../api/dist/src/app.module.js");
  app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
    logger: ["error"],
    abortOnError: false,
  });
  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.listen(0, "127.0.0.1");
  process.env.VITE_API_URL = (await app.getUrl()) + "/api/v1";
  vite = await createServer({
    mode: "backend",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  for (const key of ["sessionStorage", "localStorage"])
    Object.defineProperty(globalThis, key, { value: { getItem: () => null } });
  const api = await vite.ssrLoadModule("/src/features/records/api.ts");
  assert.equal(api.base, process.env.VITE_API_URL);
  const row = {
    legalName: "Vendor Test",
    paymentTermId: "term",
    payableAccountId: "ap",
    currency: "INR",
    line1: "Test Road",
    city: "Test",
    region: "KA",
    postalCode: "560001",
    country: "India",
  };
  await api.save("vendors", row);
  const [vendor] = await api.list("vendors");
  assert.equal(vendor.termName, "Net 30");
  assert.equal(vendor.line1, row.line1);
  await api.save("vendors", { ...row, legalName: "Edited" }, vendor.id);
  assert.equal((await api.list("vendors"))[0].legalName, "Edited");
  await assert.rejects(api.save("vendors", { ...row, email: "invalid" }), {
    status: 400,
  });
  console.log(
    "HTTP vendor create/read/update/invalid email passed with Nest + Prisma + Docker PostgreSQL",
  );
} finally {
  try {
    await vite?.close();
    await app?.close();
  } finally {
    docker("stop", "-t", "2", container);
  }
}

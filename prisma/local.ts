import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

export function demoClient(write = false) {
  const raw = process.env[write ? "MIGRATION_URL" : "DATABASE_URL"] ?? "";
  const user = write ? "vts_migrate" : "vts_app";
  const password = raw.match(
    /^mysql:\/\/(?:vts_app|vts_migrate):([0-9a-f]{64})@127\.0\.0\.1:33169\/vts_demo$/,
  )?.[1];
  if (
    !password ||
    !raw.startsWith("mysql://" + user + ":") ||
    process.env.VTS_ENV !== "local" ||
    process.env.NODE_ENV === "production"
  )
    throw Error("Chỉ dùng với vts_demo trên máy phát triển.");
  return new PrismaClient({
    adapter: new PrismaMariaDb({
      host: "127.0.0.1",
      port: 33169,
      user,
      password,
      database: "vts_demo",
      cachingRsaPublicKey: "mysql-public.pem",
      connectionLimit: 3,
      timezone: "Z",
    }),
  });
}

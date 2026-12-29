import "dotenv/config";

declare const process: {
  env: Record<string, string | undefined>;
};

export default {
  schema: "src/prisma/contract.prisma",
  migrations: {
    path: "migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
};

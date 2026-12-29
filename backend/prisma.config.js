import "dotenv/config";
export default {
    schema: "src/prisma/contract.prisma",
    migrations: {
        path: "migrations",
    },
    datasource: {
        url: process.env.DATABASE_URL ?? "",
    },
};
//# sourceMappingURL=prisma.config.js.map
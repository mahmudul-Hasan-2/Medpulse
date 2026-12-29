import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "./contract.json";
const url = process.env.DATABASE_URL;
if (!url) {
    throw new Error("DATABASE_URL is not set in environment variables.");
}
export const contract = contractFromJson(contractJson);
export const db = postgres({
    contract,
    url,
});
//# sourceMappingURL=db.js.map
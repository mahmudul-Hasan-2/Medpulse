import "dotenv/config";
import contractJson from "./contract.json";

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error("DATABASE_URL is not set in environment variables.");
}

type PostgresModule = typeof import("@prisma/orm-postgres/runtime");
type StaticModule = typeof import("@prisma/orm-postgres/static");

type ContractJsonType = typeof contractJson;
type LoadedContract = ReturnType<StaticModule["contractFromJson"]> & {
  __contractJson?: ContractJsonType;
};
type CreatePostgresFn = PostgresModule["default"];
type LoadedPostgresClient = ReturnType<CreatePostgresFn>;

let cachedContract: LoadedContract | null = null;
let cachedDb: LoadedPostgresClient | null = null;
let initPromise: Promise<LoadedPostgresClient> | null = null;

export async function getContract(): Promise<LoadedContract> {
  if (cachedContract) {
    return cachedContract;
  }

  const { contractFromJson }: StaticModule =
    await import("@prisma/orm-postgres/static");
  cachedContract = contractFromJson(contractJson) as LoadedContract;
  return cachedContract;
}

export async function getDb(): Promise<LoadedPostgresClient> {
  if (cachedDb) {
    return cachedDb;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const [{ default: postgres }, contract] = await Promise.all([
        import("@prisma/orm-postgres/runtime") as Promise<PostgresModule>,
        getContract(),
      ]);

      const client = (
        postgres as unknown as (options: {
          contract: LoadedContract;
          url: string;
        }) => LoadedPostgresClient
      )({
        contract,
        url: url as string,
      });

      cachedDb = client;
      return client;
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  return initPromise;
}

function createDbProxy(): LoadedPostgresClient {
  return new Proxy({} as LoadedPostgresClient, {
    get(_target, prop, receiver) {
      if (!cachedDb) {
        throw new Error(
          `Database client is not initialized yet while accessing '${String(prop)}'. Call 'await getDb()' during startup or request handling before using 'db'.`,
        );
      }

      const value = Reflect.get(cachedDb, prop, receiver);
      return typeof value === "function" ? value.bind(cachedDb) : value;
    },
  });
}

export const db: LoadedPostgresClient = createDbProxy();

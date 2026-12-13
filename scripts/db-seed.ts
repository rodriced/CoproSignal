import { createDatabase } from "../src/server/db/client";
import { seed } from "../src/server/db/seed";

async function main() {
  const ownerUrl = process.env.DATABASE_OWNER_URL;
  if (!ownerUrl) throw new Error("DATABASE_OWNER_URL is missing");
  const { db, pool } = createDatabase(ownerUrl);
  try {
    await seed(db);
  } finally {
    await pool.end();
  }
  console.log("[db:seed] done");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

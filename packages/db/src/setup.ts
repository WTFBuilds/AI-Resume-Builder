import { config } from "dotenv";
config({ path: new URL("../../../apps/web/.env.local", import.meta.url) });
const { db, client } = await import("./client");
try {
  await db.collection("resumes").createIndexes([
    { key: {userId: 1, status: 1, updatedAt: -1} },
    { key: {userId: 1, slot: 1}, unique: true, partialFilterExpression: {status: "active"} },
  ]);
  for (const name of ["resumes", "tags", "versions", "shares"]) {
    await db.collection(name).createIndex({id: 1}, {unique: true});
  }
  await db.collection("resumes").createIndex({userId: 1, id: 1}, {unique: true});
  await db.collection("versions").createIndex({userId: 1, resumeId: 1, createdAt: -1});
  await db.collection("tags").createIndex({userId: 1, name: 1}, {unique: true});
  await db.collection("shares").createIndex({token: 1}, {unique: true});
  await db.collection("shares").createIndex({userId: 1, resumeId: 1, createdAt: -1});
  await db.collection("user").createIndex({email: 1}, {unique: true});
  await db.collection("session").createIndex({token: 1}, {unique: true});
  await db.collection("session").createIndex({userId: 1});
  await db.collection("session").createIndex({expiresAt: 1}, {expireAfterSeconds: 0});
  await db.collection("account").createIndex({providerId: 1, accountId: 1}, {unique: true});
  await db.collection("account").createIndex({userId: 1});
  await db.collection("verification").createIndex({identifier: 1});
  await db.collection("verification").createIndex({expiresAt: 1}, {expireAfterSeconds: 0});
  console.log("MongoDB indexes ready");
} finally {
  await client.close();
}

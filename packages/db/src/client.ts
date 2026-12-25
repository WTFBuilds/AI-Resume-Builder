import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Set MONGODB_URI in apps/web/.env.local");

const runtime = globalThis as typeof globalThis & { aiResumeClient?: MongoClient };
export const client = runtime.aiResumeClient ??= new MongoClient(uri, {
  maxPoolSize: 20,
  maxIdleTimeMS: 60000,
  serverSelectionTimeoutMS: 8000,
});
export const db = client.db(process.env.MONGODB_DB || "airesume");

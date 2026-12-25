import { ACTIVE_RESUME_LIMIT } from "./limits";
import { randomBytes, randomUUID } from "node:crypto";
import { MongoServerError, type Filter } from "mongodb";
import {
  defaultResumeConfig, emptyResumeData, TEMPLATES,
  ResumeConfigSchema, ResumeDataSchema, type ResumeData, type ResumeConfig,
} from "@airesume/templates";
import { db, client } from "./client";

export class NotFoundError extends Error {
  constructor(message = "Not found") { super(message); }
}
export class ForbiddenError extends Error {}
export class ValidationError extends Error {}
export class QuotaError extends Error {}
export class ConflictError extends Error {
  constructor(readonly current: ResumeRow) { super("Document changed since last save"); }
}

interface Owned {
  id: string;
  userId: string;
  createdAt: Date;
}
interface Snapshot {
  title: string;
  templateId: string;
  data: ResumeData;
  config: ResumeConfig;
}
export interface ResumeRow extends Owned, Snapshot {
  status: "active" | "archived" | "trashed";
  slot: number | null;
  updatedAt: Date;
  trashedAt: Date | null;
  editsSinceVersion: number;
  lastVersionAt: Date;
  tagIds: string[];
}
export interface TagRow extends Owned { name: string; color: string | null }
interface VersionRow extends Owned {
  resumeId: string;
  snapshot: Snapshot;
  label: string | null;
  auto: boolean;
}
interface ShareLinkRow extends Owned {
  resumeId: string;
  token: string;
  revoked: boolean;
  expiresAt: Date | null;
}

const resumes = db.collection<ResumeRow>("resumes");
const versions = db.collection<VersionRow>("versions");
const tags = db.collection<TagRow>("tags");
const shares = db.collection<ShareLinkRow>("shares");
const projection = { _id: 0 };


// A partial unique index on (userId, slot) makes the quota atomic across tabs.
async function allocateSlot<T>(userId: string, write: (slot: number) => Promise<T>) {
  const occupied = await resumes.distinct("slot", {userId, status: "active"});
  for (let slot = 0; slot < ACTIVE_RESUME_LIMIT; slot++) {
    if (occupied.includes(slot)) continue;
    try {
      return await write(slot);
    } catch (error) {
      if (!(error instanceof MongoServerError && error.code === 11000)) throw error;
    }
  }
  throw new QuotaError(`Free plan allows ${ACTIVE_RESUME_LIMIT} active resumes. Archive one to make room.`);
}

function documentFields(input: {title: string; templateId: string; data?: unknown; config?: unknown}) {
  if (!Object.hasOwn(TEMPLATES, input.templateId)) throw new ValidationError("Unknown template");
  const data = ResumeDataSchema.safeParse(input.data === undefined ? emptyResumeData() : input.data);
  const config = ResumeConfigSchema.safeParse(input.config === undefined ? defaultResumeConfig() : input.config);
  if (!data.success || !config.success) throw new ValidationError("Invalid resume document");
  const doc = {title: input.title.trim(), templateId: input.templateId, data: data.data, config: config.data};
  if (Buffer.byteLength(JSON.stringify(doc)) > 256 * 1024) throw new ValidationError("Resume exceeds 256 KB");
  return doc;
}

export async function createResume(userId: string, input: Parameters<typeof documentFields>[0]) {
  const doc = documentFields({...input, title: input.title.trim() || "Untitled resume"});
  return allocateSlot(userId, async slot => {
    const now = new Date();
    const row: ResumeRow = {
      ...doc, id: randomUUID(), userId, status: "active", slot, tagIds: [],
      createdAt: now, updatedAt: now, trashedAt: null, editsSinceVersion: 0, lastVersionAt: now,
    };
    await resumes.insertOne({...row});
    return row;
  });
}

export async function duplicateResume(userId: string, id: string) {
  const row = await requireResume(userId, id);
  return createResume(userId, {...row, title: row.title.slice(0, 193) + " (copy)"});
}

export async function listResumes(userId: string, options: {
  status?: ResumeRow["status"]; q?: string; tagId?: string; limit?: number; offset?: number;
} = {}) {
  const filter: Filter<ResumeRow> = { userId, status: options.status ?? "active" };
  if (options.q) filter.title = new RegExp(options.q.slice(0,200).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  if (options.tagId) filter.tagIds = options.tagId;
  const [items, total] = await Promise.all([
    resumes.find(filter, {projection: {id:1, title:1, templateId:1, status:1, updatedAt:1, _id:0}})
      .sort({updatedAt:-1}).skip(options.offset ?? 0).limit(options.limit ?? 100).toArray(),
    resumes.countDocuments(filter),
  ]);
  return {items, total};
}

export async function requireResume(userId: string, id: string) {
  const row = await resumes.findOne({id, userId}, {projection});
  if (!row) throw new NotFoundError("Resume not found");
  return row;
}

function versionOf(row: ResumeRow, label: string | null): VersionRow {
  const {title, templateId, data, config} = row;
  return {
    id: randomUUID(), resumeId: row.id, userId: row.userId, createdAt: new Date(),
    snapshot: {title, templateId, data, config}, label, auto: label === null,
  };
}

// Keep the editor's timestamp token monotonic even for two writes in one millisecond.
function nextTime(row: ResumeRow) {
  return new Date(Math.max(Date.now(), row.updatedAt.getTime() + 1));
}

export async function patchResume(userId: string, id: string,
  patch: {title?: string; templateId?: string; data?: unknown; config?: unknown},
  baseUpdatedAt?: string, restoreLabel?: string,
) {
  const row = await requireResume(userId, id);
  if (baseUpdatedAt !== undefined && baseUpdatedAt !== row.updatedAt.toISOString()) throw new ConflictError(row);
  const doc = documentFields({...row, ...patch});
  if (!doc.title) throw new ValidationError("Title cannot be empty");
  const due = restoreLabel || row.editsSinceVersion >= 20 || Date.now() - row.lastVersionAt.getTime() >= 300000;
  const updatedAt = nextTime(row);
  const changes = {
    ...doc, updatedAt, editsSinceVersion: due ? 1 : row.editsSinceVersion + 1,
    lastVersionAt: due ? updatedAt : row.lastVersionAt,
  };
  const filter = {userId, id, updatedAt: row.updatedAt};
  const result = due
    ? await client.withSession(session => session.withTransaction(async () => {
        const write = await resumes.updateOne(filter, {$set: changes}, {session});
        if (write.matchedCount) await versions.insertOne(versionOf(row, restoreLabel ?? null), {session});
        return write;
      }))
    : await resumes.updateOne(filter, {$set: changes});
  if (!result.matchedCount) throw new ConflictError(await requireResume(userId, id));
  return {...row, ...changes};
}

export async function setResumeStatus(userId: string, id: string, status: ResumeRow["status"]) {
  const row = await requireResume(userId, id);
  if (row.status === status) return row;
  async function change(slot: number | null) {
    const updatedAt = nextTime(row);
    const changes = {status, updatedAt, slot, trashedAt: status === "trashed" ? updatedAt : null};
    const result = await resumes.updateOne({userId, id, updatedAt: row.updatedAt}, {$set: changes});
    if (!result.matchedCount) throw new ConflictError(await requireResume(userId, id));
    return {...row, ...changes};
  }
  return status === "active" ? allocateSlot(userId, change) : change(null);
}

export async function deleteResumeForever(userId: string, id: string) {
  await client.withSession(session => session.withTransaction(async () => {
    const result = await resumes.deleteOne({userId, id}, {session});
    if (!result.deletedCount) throw new NotFoundError();
    await versions.deleteMany({userId, resumeId: id}, {session});
    await shares.deleteMany({userId, resumeId: id}, {session});
  }));
}

export async function listVersions(userId: string, resumeId: string, limit = 50) {
  return versions.find({userId, resumeId}, {projection: {id:1, label:1, auto:1, createdAt:1, "snapshot.title":1}})
    .sort({createdAt:-1}).limit(limit).toArray();
}

export async function getVersion(userId: string, resumeId: string, id: string) {
  const version = await versions.findOne({userId, resumeId, id}, {projection});
  if (!version) throw new NotFoundError("Version not found");
  return version;
}

export async function createManualVersion(userId: string, id: string, label: string) {
  const row = await requireResume(userId, id);
  const version = versionOf(row, label);
  await client.withSession(session => session.withTransaction(async () => {
    const result = await resumes.updateOne({userId, id, updatedAt: row.updatedAt},
      {$set: {lastVersionAt: version.createdAt, editsSinceVersion: 0}}, {session});
    if (!result.matchedCount) throw new ConflictError(row);
    await versions.insertOne({...version}, {session});
  }));
  return version;
}

export function listTags(userId: string) {
  return tags.find({userId}, {projection}).sort({name:1}).toArray();
}

export async function createTag(userId: string, name: string, color?: string) {
  const tag = {id: randomUUID(), userId, name: name.trim(), color: color ?? null, createdAt: new Date()};
  if (!tag.name) throw new ValidationError("Tag name cannot be empty");
  try {
    await tags.insertOne({...tag});
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) throw new ValidationError("Tag already exists");
    throw error;
  }
  return tag;
}

export async function deleteTag(userId: string, id: string) {
  await tags.deleteOne({id,userId});
  await resumes.updateMany({userId, tagIds:id}, {$pull: {tagIds:id}});
}

export async function setResumeTags(userId: string, id: string, tagIds: string[]) {
  const owned = await tags.distinct("id", {userId, id: {$in: tagIds}});
  const result = await resumes.updateOne({userId, id}, {$set: {tagIds: owned}});
  if (!result.matchedCount) throw new NotFoundError();
}

export async function listTagsForAllResumes(userId: string) {
  const [all, rows] = await Promise.all([
    listTags(userId),
    resumes.find({userId}, {projection:{id:1, tagIds:1}}).toArray(),
  ]);
  return new Map(rows.map(row => [row.id, all.filter(tag => row.tagIds.includes(tag.id))]));
}

export async function createShareLink(userId: string, resumeId: string, options: {expiresAt?: Date} = {}) {
  const link = {
    id: randomUUID(), userId, resumeId, token: randomBytes(18).toString("base64url"),
    createdAt: new Date(), revoked: false, expiresAt: options.expiresAt ?? null,
  };
  await client.withSession(session => session.withTransaction(async () => {
    const owned = await resumes.updateOne({userId, id:resumeId}, {$set: {lastSharedAt: link.createdAt}}, {session});
    if (!owned.matchedCount) throw new NotFoundError();
    await shares.insertOne({...link}, {session});
  }));
  return link;
}

export function listShareLinks(userId: string, resumeId: string) {
  return shares.find({userId, resumeId}, {projection}).sort({createdAt:-1}).toArray();
}

export async function revokeShareLink(userId: string, resumeId: string, id: string) {
  const result = await shares.updateOne({userId, resumeId, id}, {$set: {revoked:true}});
  if (!result.matchedCount) throw new NotFoundError("Share link not found");
}

export async function getActiveShareByToken(token: string) {
  const share = await shares.findOne({token, revoked:false, $or:[{expiresAt:null}, {expiresAt:{$gt:new Date()}}]});
  if (!share) return null;
  const resume = await resumes.findOne({userId: share.userId, id: share.resumeId, status: {$ne:"trashed"}}, {projection});
  return resume ? {share, resume} : null;
}

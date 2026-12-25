import { getVersion, patchResume } from "@airesume/db";
import { NextResponse } from "next/server";
import { apiUser, handleApiError } from "@/lib/api";


/** Restore a version: snapshot the current state first (restores are undoable). */
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string; versionId: string }> },
) {
  const { user, response } = await apiUser();
  if (response) return response;
  try {
    const { id, versionId } = await params;
    const version = await getVersion(user.id, id, versionId);
    const row = await patchResume(user.id, id, version.snapshot, undefined, "Before restore");
    return NextResponse.json({
      updatedAt: row.updatedAt.toISOString(),
      restoredFrom: version.createdAt.toISOString(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

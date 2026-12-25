import { getVersion } from "@airesume/db";
import { NextResponse } from "next/server";
import { apiUser, handleApiError } from "@/lib/api";

/** Full snapshot of a single version (used by Restore). */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; versionId: string }> },
) {
  const { user, response } = await apiUser();
  if (response) return response;
  try {
    const { id, versionId } = await params;
    const version = await getVersion(user.id, id, versionId);
    return NextResponse.json({
      id: version.id,
      label: version.label,
      auto: version.auto,
      createdAt: version.createdAt.toISOString(),
      snapshot: version.snapshot,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

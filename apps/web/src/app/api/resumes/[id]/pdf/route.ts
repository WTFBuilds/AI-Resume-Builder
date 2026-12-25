import { requireResume } from "@airesume/db";
import { apiUser, handleApiError, jsonError } from "@/lib/api";
import { renderPdf, ResumeOverflowError, PreviewMismatchError } from "@/lib/pdf";

export const maxDuration = 60;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await apiUser();
  if (response) return response;
  try {
    const { id } = await params;
    const row = await requireResume(user.id, id);
    const revision = new URL(req.url).searchParams.get("revision");
    if (row.status === "trashed") return jsonError(404, { error: "Resume is in trash" });
    if (revision && revision !== row.updatedAt.toISOString()) {
      return jsonError(409, { error: "Resume changed in another tab. Reload before exporting." });
    }

    const signature = new URL(req.url).searchParams.get("fit");
    if (signature !== null && !/^\d{1,2}-[a-f0-9]{1,8}$/.test(signature)) {
      return jsonError(400, { error: "Invalid preview layout" });
    }
    const pdf = await renderPdf(user.id, {
      data: row.data, config: row.config, templateSlug: row.templateId,
    }, signature ?? undefined);
    if (pdf === null) return jsonError(429, {error: "PDF renderer busy. Try again shortly."});
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="airesume-${row.id}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    if (err instanceof ResumeOverflowError) return jsonError(422, { error: err.message, code: "page_overflow" });
    if (err instanceof PreviewMismatchError) return jsonError(409, { error: err.message });
    return handleApiError(err);
  }
}

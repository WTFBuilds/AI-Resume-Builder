"use client";

import {
  Archive,
  ArchiveRestore,
  Braces,
  Copy,
  MoreHorizontal,
  Pencil,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { SheetIcon } from "./sheet-icon";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { TEMPLATES } from "@airesume/templates";
import {
  Badge,
  Button,
  Dialog,
  Dropdown,
  EmptyState,
  Input,
  MenuItem,
  MenuSeparator,
} from "@airesume/ui";
import { timeAgo } from "@/lib/format";

export interface ResumeListItem {
  id: string;
  title: string;
  templateId: string;
  updatedAt: string;
  tags: { id: string; name: string }[];
}

export function ResumeList({
  items,
  status,
  allTags = [],
  searchPlaceholder,
}: {
  items: ResumeListItem[];
  status: "active" | "archived" | "trashed";
  allTags?: { id: string; name: string }[];
  searchPlaceholder?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [renameTarget, setRenameTarget] = useState<ResumeListItem | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<ResumeListItem | null>(null);
  const [tagTarget, setTagTarget] = useState<ResumeListItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.title.toLowerCase().includes(q)) : items;
  }, [items, query]);

  async function act(
    fn: () => Promise<Response>,
    successMessage: string,
  ) {
    const res = await fn();
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Something went wrong");
      return;
    }
    toast.success(successMessage);
    router.refresh();
  }

  const emptyCopy: Record<typeof status, { title: string; description: string; cta?: boolean }> = {
    active: {
      title: "Start your first resume",
      description:
        "Choose a layout, fill in your details and watch the page take shape.",
      cta: true,
    },
    archived: {
      title: "Nothing archived",
      description: "Archived resumes stay out of your way but remain one click away.",
    },
    trashed: {
      title: "Trash is empty",
      description: "Deleted resumes rest here for 30 days before being removed for good.",
    },
  };

  return (
    <div className="space-y-4">
      {status === "active" ? (
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder ?? "Search resumes…"}
            className="pl-9"
          />
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          title={query.trim() ? "No matching resumes" : emptyCopy[status].title}
          description={query.trim() ? "Try another title or clear the search field." : emptyCopy[status].description}
          action={
            query.trim() ? (
              <Button variant="secondary" onClick={() => setQuery("")}>Clear search</Button>
            ) : status === "active" ? (
              <Link className="inline-flex items-center rounded-(--radius) bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-[var(--on-brand)]" href="/dashboard?new=1">New resume</Link>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-(--radius-lg) border border-[var(--line)] bg-[var(--surface)] shadow-(--shadow-sm)">
          {/* desktop table */}
          <table className="hidden w-full text-left md:table">
            <thead>
              <tr className="border-b border-[var(--line)] bg-[var(--surface-2)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)]">
                <th className="px-4 py-2.5">Title</th>
                <th className="w-32 px-4 py-2.5">Template</th>
                <th className="w-48 px-4 py-2.5">Last modified</th>
                <th className="w-12 px-2 py-2.5" aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[var(--line)] transition-colors last:border-0 hover:bg-[var(--surface-2)]"
                >
                  <td className="px-4 py-4">
                    <SheetIcon template={item.templateId} />
                    <Link
                      href={`/resume/${item.id}`}
                      className="inline-block max-w-[18rem] truncate align-middle font-semibold text-[var(--ink)] hover:text-[var(--accent)] hover:underline"
                    >
                      {item.title}
                    </Link>
                    {item.tags.length > 0 ? (
                      <span className="ml-2 inline-flex gap-1">
                        {item.tags.map((t) => (
                          <Badge key={t.id}>{t.name}</Badge>
                        ))}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--ink-2)]">
                    {TEMPLATES[item.templateId]?.name ?? item.templateId}
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--ink-2)]">
                    {timeAgo(item.updatedAt)}
                  </td>
                  <td className="px-2 py-3 text-right">
                    <RowActions
                      item={item}
                      status={status}
                      canTag={status === "active"}
                      onRename={() => {
                        setRenameTarget(item);
                        setRenameValue(item.title);
                      }}
                      onTag={() => setTagTarget(item)}
                      onDelete={() => setConfirmDelete(item)}
                      act={act}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* mobile cards */}
          <ul className="divide-y divide-[var(--line)] md:hidden">
            {filtered.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <SheetIcon template={item.templateId} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/resume/${item.id}`}
                    className="block truncate font-medium text-[var(--ink)]"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {TEMPLATES[item.templateId]?.name} · {timeAgo(item.updatedAt)}
                  </p>
                </div>
                <RowActions
                  item={item}
                  status={status}
                  canTag={status === "active"}
                  onRename={() => {
                    setRenameTarget(item);
                    setRenameValue(item.title);
                  }}
                  onTag={() => setTagTarget(item)}
                  onDelete={() => setConfirmDelete(item)}
                  act={act}
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {items.length > 0 ? (
        <p className="text-center text-xs text-[var(--muted)]">
          Showing {filtered.length} of {items.length} resumes.
        </p>
      ) : null}

      {/* rename dialog */}
      <Dialog
        open={renameTarget !== null}
        onClose={() => setRenameTarget(null)}
        title="Rename resume"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!renameTarget) return;
                await act(
                  () =>
                    fetch(`/api/resumes/${renameTarget.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ title: renameValue }),
                    }),
                  "Renamed",
                );
                setRenameTarget(null);
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Input
          data-autofocus
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
        />
      </Dialog>

      {/* delete-forever confirm */}
      <Dialog
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Delete forever?"
        description={`"${confirmDelete?.title ?? ""}" will be permanently deleted, including its version history. This cannot be undone.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!confirmDelete) return;
                await act(
                  () => fetch(`/api/resumes/${confirmDelete.id}?permanent=true`, { method: "DELETE" }),
                  "Deleted forever",
                );
                setConfirmDelete(null);
              }}
            >
              <Trash2 /> Delete forever
            </Button>
          </>
        }
      />

      {tagTarget ? (
        <TagDialog
          resume={tagTarget}
          allTags={allTags}
          onClose={() => setTagTarget(null)}
          act={act}
        />
      ) : null}
    </div>
  );
}

function RowActions({
  item,
  status,
  canTag,
  onRename,
  onTag,
  onDelete,
  act,
}: {
  item: ResumeListItem;
  status: "active" | "archived" | "trashed";
  canTag: boolean;
  onRename: () => void;
  onTag: () => void;
  onDelete: () => void;
  act: (fn: () => Promise<Response>, msg: string) => Promise<void>;
}) {
  async function exportJson() {
    const res = await fetch(`/api/resumes/${item.id}/json`);
    if (!res.ok) {
      toast.error("Could not export JSON");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "resume"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON downloaded");
  }

  return (
    <Dropdown
      width={200}
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label="Resume actions">
          <MoreHorizontal />
        </Button>
      }
    >
      {status === "active" ? (
        <>
          <MenuItem
            icon={<Pencil />}
            onSelect={() => (window.location.href = `/resume/${item.id}`)}
          >
            Open
          </MenuItem>
          <MenuItem icon={<Pencil />} onSelect={onRename}>
            Rename
          </MenuItem>
          {canTag ? (
            <MenuItem icon={<Tag />} onSelect={onTag}>
              Tag…
            </MenuItem>
          ) : null}
          <MenuItem
            icon={<Copy />}
            onSelect={() =>
              act(() => fetch(`/api/resumes/${item.id}/duplicate`, { method: "POST" }), "Duplicated")
            }
          >
            Duplicate
          </MenuItem>
          <MenuItem icon={<Braces />} onSelect={exportJson}>
            Export JSON
          </MenuItem>
          <MenuSeparator />
          <MenuItem
            icon={<Archive />}
            onSelect={() =>
              act(
                () =>
                  fetch(`/api/resumes/${item.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "archived" }),
                  }),
                "Archived",
              )
            }
          >
            Archive
          </MenuItem>
          <MenuItem
            icon={<Trash2 />}
            danger
            onSelect={() =>
              act(
                () =>
                  fetch(`/api/resumes/${item.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "trashed" }),
                  }),
                "Moved to trash",
              )
            }
          >
            Move to trash
          </MenuItem>
        </>
      ) : null}

      {status === "archived" ? (
        <>
          <MenuItem icon={<Braces />} onSelect={exportJson}>
            Export JSON
          </MenuItem>
          <MenuItem
            icon={<ArchiveRestore />}
            onSelect={() =>
              act(
                () =>
                  fetch(`/api/resumes/${item.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "active" }),
                  }),
                "Restored",
              )
            }
          >
            Unarchive
          </MenuItem>
          <MenuItem
            icon={<Trash2 />}
            danger
            onSelect={() =>
              act(
                () =>
                  fetch(`/api/resumes/${item.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "trashed" }),
                  }),
                "Moved to trash",
              )
            }
          >
            Move to trash
          </MenuItem>
        </>
      ) : null}

      {status === "trashed" ? (
        <>
          <MenuItem icon={<Braces />} onSelect={exportJson}>
            Export JSON
          </MenuItem>
          <MenuItem
            icon={<ArchiveRestore />}
            onSelect={() =>
              act(
                () =>
                  fetch(`/api/resumes/${item.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "active" }),
                  }),
                "Restored",
              )
            }
          >
            Restore
          </MenuItem>
          <MenuItem icon={<X />} danger onSelect={onDelete}>
            Delete forever
          </MenuItem>
        </>
      ) : null}
    </Dropdown>
  );
}

/** Assign / unassign user tags on one resume. */
function TagDialog({
  resume,
  allTags,
  onClose,
  act,
}: {
  resume: ResumeListItem;
  allTags: { id: string; name: string }[];
  onClose: () => void;
  act: (fn: () => Promise<Response>, msg: string) => Promise<void>;
}) {
  const [selected, setSelected] = useState<string[]>(
    resume.tags.map((t) => t.id),
  );
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const [localTags, setLocalTags] = useState(allTags);

  async function createTag() {
    const name = newName.trim();
    if (!name) return;
    setCreating(true);
    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const body = await res.json();
      if (!res.ok) {
        toast.error(body.error ?? "Could not create tag");
        return;
      }
      setLocalTags((t) => [...t, { id: body.id, name: body.name }]);
      setSelected((s) => [...s, body.id]);
      setNewName("");
    } finally {
      setCreating(false);
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Tag “${resume.title}”`}
      description="Tags are private to you — use them to organize campaigns."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              await act(
                () =>
                  fetch(`/api/resumes/${resume.id}/tags`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ tagIds: selected }),
                  }),
                "Tags updated",
              );
              onClose();
            }}
          >
            Save tags
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {localTags.length > 0 ? (
          <ul className="space-y-1.5">
            {localTags.map((t) => (
              <li key={t.id}>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-(--radius) px-2 py-1.5 text-sm text-[var(--ink)] hover:bg-[var(--surface-2)]">
                  <input
                    type="checkbox"
                    checked={selected.includes(t.id)}
                    onChange={(e) =>
                      setSelected((s) =>
                        e.target.checked ? [...s, t.id] : s.filter((id) => id !== t.id),
                      )
                    }
                    className="size-4 rounded border-[var(--line-strong)] accent-[var(--accent)]"
                  />
                  {t.name}
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[var(--ink-2)]">No tags yet — create your first below.</p>
        )}
        <div className="flex gap-2 border-t border-[var(--line)] pt-3">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New tag name"
            onKeyDown={(e) => {
              if (e.key === "Enter") createTag();
            }}
          />
          <Button variant="secondary" onClick={createTag} disabled={creating || !newName.trim()}>
            Add
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

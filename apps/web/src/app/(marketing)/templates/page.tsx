import type { Metadata } from "next";
import { Gallery } from "@/components/marketing/gallery";
import { getSessionUser } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Resume templates",
  description: "Explore four one-page resume layouts with selectable text. Pick a template and customize it in the live editor.",
};

export default async function TemplatesPage() {
  const user = await getSessionUser();
  return (
    <>
      <header className="shell subhead">
        <span className="kicker">Templates</span>
        <h1>Choose your <em>layout.</em></h1>
        <p>Preview each template with the same sample resume. Switch layouts at any time in the editor.</p>
      </header>
      <div className="shell pb-24"><Gallery signedIn={Boolean(user)} /></div>
    </>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Copy, KeyRound, Lock } from "lucide-react";
import { Button, Card, EmptyState, Field, PageHeader, TextArea, useToast } from "@/components/ui";
import { API_URL, WEB_URL, api } from "@/lib/api";
import { useProject } from "@/lib/project-context";

export default function SettingsPage() {
  const { project, role } = useProject();
  if (role !== "LEAD") return (
    <>
      <PageHeader title="Project settings" subtitle="Widget key, allowed websites, GitHub connection and project details." />
      <EmptyState icon={<Lock className="h-7 w-7" />} title="Settings are for Project Leads" text="Your role in this project does not include settings. Ask the Project Lead if something needs to change, such as the staging URL or GitHub connection."
        action={<Link href={"/app/projects/" + project.id} className="inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brandstrong">Back to overview</Link>} />
    </>
  );
  return (
    <>
      <PageHeader title="Project settings" subtitle="Widget key, allowed websites, GitHub connection and project details. Changes here apply to everyone in the project." />
      <div className="space-y-6">
        <DetailsCard />
        <WidgetCard key={project.apiKeyPrefix} />
      </div>
    </>
  );
}

function DetailsCard() {
  const { project, reload } = useProject();
  const toast = useToast();
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [stagingUrl, setStagingUrl] = useState(project.stagingUrl ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await api(`/projects/${project.id}`, { method: "PATCH", body: { name, description, stagingUrl: stagingUrl || undefined } });
      toast("Project updated");
      reload();
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <Card>
      <h2 className="mb-4 font-semibold">Details</h2>
      <form onSubmit={save} className="space-y-4">
        <Field label="Project name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
        <TextArea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
        <Field label="Staging site URL" type="url" value={stagingUrl} onChange={(e) => setStagingUrl(e.target.value)} />
        {error && <p className="rounded-lg bg-dangersoft px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
        <Button type="submit" variant="primary" loading={busy}>Save details</Button>
      </form>
    </Card>
  );
}

function WidgetCard() {
  const { project } = useProject();
  const toast = useToast();
  const snippet = `<script src="${WEB_URL}/inspectflow-widget.js"\n        data-key="YOUR_WIDGET_KEY"\n        data-api="${API_URL}" defer></script>`;
  const copy = (text: string) => { navigator.clipboard?.writeText(text); toast("Copied"); };

  return (
    <Card>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold"><KeyRound className="h-4 w-4" aria-hidden="true" /> Widget installation</h2>
        <Link href={"/app/projects/" + project.id + "/widget-studio"} className="text-sm font-medium text-brand hover:underline">Open Widget Studio</Link>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg bg-surface2 p-3 text-sm">
        <span>Current key starts with <code className="rounded bg-surface px-1.5">{project.apiKeyPrefix}...</code></span>
      </div>
      <p className="mb-1 text-sm font-medium">Embed code for your staging site</p>
      <div className="relative">
        <pre className="overflow-x-auto rounded-lg bg-[#0f1626] p-3 pr-12 text-xs leading-relaxed text-slate-100">{snippet}</pre>
        <button onClick={() => copy(snippet)} aria-label="Copy snippet" className="absolute right-2 top-2 rounded-md bg-white/10 p-1.5 text-white hover:bg-white/20"><Copy className="h-4 w-4" /></button>
      </div>
    </Card>
  );
}

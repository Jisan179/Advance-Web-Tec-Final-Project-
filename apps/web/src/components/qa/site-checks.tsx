"use client";

import Link from "next/link";
import useSWR from "swr";
import { ScanLine } from "lucide-react";
import { Badge, EmptyState, Loading } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { useProject } from "@/lib/project-context";
import { Failed, MetricCards, QaFrame, QaTable } from "./shared";

type Scan = { id: string; pages: number; findings: number; tickets: number; createdAt: string };
type Finding = { id: string; code: string; path: string; detail: string; ticketId: string | null; ticketNumber: number | null };
type Scans = { items: Scan[]; selected?: Scan; findings: Finding[] };
const names: Record<string, string> = { BROKEN_LINK: "Broken internal link", MISSING_TITLE: "Missing page title", MISSING_ALT: "Missing image alt attribute", PAGE_UNAVAILABLE: "Page unavailable" };

export default function SiteChecksPage() {
  const { project, role } = useProject();
  const { data, error, mutate } = useSWR<Scans>("/projects/" + project.id + "/site-checks");
  const selected = data?.selected;
  const findings = data?.findings ?? [];

  return <QaFrame project={project} role={role} title="Site quality checks" subtitle="Scan staging pages for missing titles, image alt text and broken internal links, then turn findings into tickets.">
    {error ? <Failed error={error} retry={mutate} /> : !data ? <Loading /> : selected ? <>
      <MetricCards metrics={[["Pages checked", selected.pages], ["Findings", selected.findings], ["Tickets created", selected.tickets]]} />
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex flex-wrap items-end justify-between gap-3 px-4 py-3">
          <div><h2 className="font-semibold">Scan findings</h2><p className="mt-1 text-sm text-muted">{formatDateTime(selected.createdAt)}</p></div>
        </div>
        <QaTable columns={["Finding", "Page", "Evidence", "Ticket"]} empty={findings.length ? undefined : "No problems found in this scan."}>
          {findings.map((f) => <tr key={f.id}><td><Badge tone={f.code === "BROKEN_LINK" || f.code === "PAGE_UNAVAILABLE" ? "danger" : "warn"}>{names[f.code] ?? f.code}</Badge></td>
            <td><code>{f.path}</code></td><td>{f.detail}</td><td>{f.ticketId ?
              <Link className="whitespace-nowrap text-brandstrong hover:underline" href={"/app/tickets/" + f.ticketId}>IF-{f.ticketNumber}</Link> :
              <span className="text-muted">Not linked</span>}</td></tr>)}
        </QaTable>
      </div>
    </> : <EmptyState icon={<ScanLine className="h-7 w-7" />} title="No scans yet"
      text={project.stagingUrl ? "InspectFlow opens your staging pages and looks for missing titles, images without alt text and broken internal links. Each finding can become a ticket." : "Site checks run against your staging site. Add its address in project settings first."}
      action={!project.stagingUrl && role === "LEAD" ? <Link href={"/app/projects/" + project.id + "/settings"} className="inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brandstrong">Add the staging URL</Link> : undefined} />}
  </QaFrame>;
}

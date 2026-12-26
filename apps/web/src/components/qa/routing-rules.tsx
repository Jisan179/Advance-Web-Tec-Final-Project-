"use client";

import Link from "next/link";
import useSWR from "swr";
import { GitPullRequestArrow } from "lucide-react";
import { Badge, Card, EmptyState, Loading, Notice } from "@/components/ui";
import { useProject } from "@/lib/project-context";
import { PRIORITY_LABEL, SEVERITY_LABEL, type TicketPriority } from "@/lib/types";
import { Failed, QaFrame, QaTable } from "./shared";

const sources = { ANY: "Any source", WIDGET: "Staging widget", DASHBOARD: "Dashboard", TEST_RUN: "Test run", SITE_CHECK: "Site check" };
type Rule = { id: string; name: string; source: keyof typeof sources; severity: "ANY" | keyof typeof SEVERITY_LABEL;
  assigneeId: string | null; assigneeName: string | null; priority: TicketPriority | null; enabled: boolean; matches: number };
type Rules = { rules: Rule[]; assignees: { id: string; name: string }[] };

export default function RoutingRulesPage() {
  const { project, role } = useProject();
  const canEdit = role === "LEAD";
  const { data, error, mutate } = useSWR<Rules>("/projects/" + project.id + "/routing-rules");

  return <QaFrame project={project} role={role} title="Routing rules" subtitle="Assign and prioritize new reports automatically, based on where they came from and how severe they are."
    notice={!canEdit ? <Notice tone="permission" title="Read only">Only the Project Lead can add or change routing rules. You can see how new reports are routed.</Notice> : undefined}>
    <Card className="mb-4">
      <h2 className="font-semibold">How rules are applied</h2>
      <p className="mt-1 text-sm text-muted">InspectFlow applies the first enabled match when a ticket is created. An exact source and severity match comes first, then source-only, severity-only, and finally the fallback rule.</p>
      <Link href={"/app/projects/" + project.id + "/tickets"} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4 hover:no-underline">View routed tickets</Link>
    </Card>
    {error ? <Failed error={error} retry={mutate} /> : !data ? <Loading /> : <>
      {!data.rules.length ? <EmptyState icon={<GitPullRequestArrow className="h-7 w-7" />} title="No routing rules yet"
        text={canEdit ? "Without rules, every new report lands unassigned at normal priority. Add a rule to route them automatically." : "Every new report lands unassigned at normal priority until the Project Lead adds a rule."} /> :
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <QaTable columns={["Rule", "Matches", "Assignment", "Priority", "Applied"]}>
            {data.rules.map((rule) => <tr key={rule.id}>
              <td><div className="font-semibold">{rule.name}</div><Badge tone={rule.enabled ? "ok" : "neutral"}>{rule.enabled ? "Enabled" : "Disabled"}</Badge></td>
              <td><span>{sources[rule.source]}</span><span className="block text-xs text-muted">{rule.severity === "ANY" ? "Any severity" : SEVERITY_LABEL[rule.severity]}</span></td>
              <td>{rule.assigneeName ?? (rule.assigneeId ? "Assignee unavailable" : "No assignment")}</td>
              <td>{rule.priority ? PRIORITY_LABEL[rule.priority] : "Unchanged"}</td>
              <td>{rule.matches}</td>
            </tr>)}
          </QaTable>
        </div>}
    </>}
  </QaFrame>;
}

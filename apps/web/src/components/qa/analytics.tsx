"use client";

import useSWR from "swr";
import { Loading } from "@/components/ui";
import { useProject } from "@/lib/project-context";
import { Failed, MetricCards, QaFrame, QaTable } from "./shared";

type Counts = { reported: number; resolved: number; verified: number; reopened: number };
type Analytics = {
  summary: Counts & { medianHours: number | null };
  series: (Counts & { date: string })[];
  builds: (Counts & { name: string })[];
  choices: { id: string; name: string }[];
};

export default function AnalyticsPage() {
  const { project, role } = useProject();
  const { data, error, mutate } = useSWR<Analytics>("/projects/" + project.id + "/qa-analytics?days=30");
  return <QaFrame project={project} role={role} title="QA analytics" subtitle="See how quickly issues move from reported to verified, build by build.">
    {error ? <Failed error={error} retry={mutate} /> : !data ? <Loading /> : <>
      <MetricCards metrics={[["Reported", data.summary.reported], ["Verified", data.summary.verified],
        ["Median resolution", data.summary.medianHours === null ? "—" : data.summary.medianHours + " h", "Time from report to resolution"], ["Reopened", data.summary.reopened]]} />
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <h2 className="px-4 py-3 font-semibold">Build breakdown</h2>
        <QaTable columns={["Build", "Reported", "Resolved", "Verified", "Reopened"]} empty={data.builds.length ? undefined : "No ticket activity in the last 30 days."}>
          {data.builds.map((b, i) => <tr key={i}><td className="font-medium">{b.name}</td><td>{b.reported}</td><td>{b.resolved}</td><td>{b.verified}</td><td>{b.reopened}</td></tr>)}
        </QaTable>
      </div>
    </>}
  </QaFrame>;
}

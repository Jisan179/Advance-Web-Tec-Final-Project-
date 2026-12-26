"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/ui";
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
      <div className="space-y-6" />
    </>
  );
}

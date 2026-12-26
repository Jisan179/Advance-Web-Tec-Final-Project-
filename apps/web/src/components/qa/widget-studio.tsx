"use client";

import { useState } from "react";
import useSWR from "swr";
import { Button, Card, Field, Loading, Select } from "@/components/ui";
import { api } from "@/lib/api";
import { useProject } from "@/lib/project-context";
import { Failed, QaFrame, useQaAction } from "./shared";

type Settings = { label: string; color: string; position: "left" | "right"; requireExpected: boolean; requireSteps: boolean };

export default function WidgetStudioPage() {
  const { project, role } = useProject();
  const path = "/projects/" + project.id + "/widget-studio";
  const { data, error, mutate } = useSWR<Settings>(path);
  const [draft, setDraft] = useState<Partial<Settings>>({});
  const { pending, run } = useQaAction();
  const settings = data ? { ...data, ...draft } : null;
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => setDraft((previous) => ({ ...previous, [key]: value }));
  const dirty = !!data && settings && Object.keys(draft).some((key) => settings[key as keyof Settings] !== data[key as keyof Settings]);

  function publish() {
    if (!settings) return;
    void run(async () => {
      const saved = await api<Settings>(path, { method: "PATCH", body: settings });
      await mutate(saved, false);
      setDraft({});
    }, "Widget settings published");
  }

  return <QaFrame project={project} role={role} title="Widget studio" subtitle="Choose how the Report issue button looks and which details testers must give. The preview updates as you type."
    actions={<div className="flex gap-2"><Button disabled={!dirty || pending} onClick={() => setDraft({})}>Discard</Button>
      <Button variant="primary" loading={pending} disabled={!dirty || !settings?.label.trim()} onClick={publish}>Publish changes</Button></div>}>
    {error ? <Failed error={error} retry={mutate} /> : !settings ? <Loading /> : <div className="grid gap-4 xl:grid-cols-2">
      <Card className="min-w-0">
        <h2 className="mb-3 font-semibold">Button appearance</h2>
        <div className="space-y-3">
          <Field label="Button label" maxLength={42} value={settings.label} onChange={(e) => update("label", e.target.value)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Button color" type="color" value={settings.color} onChange={(e) => update("color", e.target.value)} />
            <Select label="Position" value={settings.position} onChange={(e) => update("position", e.target.value === "left" ? "left" : "right")}>
              <option value="right">Bottom right</option><option value="left">Bottom left</option>
            </Select>
          </div>
        </div>
      </Card>
    </div>}
  </QaFrame>;
}

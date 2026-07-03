"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertCircle } from "lucide-react";

import { useAppData } from "@/components/providers/app-provider";
import { Panel } from "@/components/ui/panel";
import { ScreenHeader } from "@/components/ui/screen-header";
import { deriveResult, toFormValues } from "@/lib/game-logic";
import type { GameEntry, GameFormValues } from "@/lib/types";
import { gameFormSchema } from "@/lib/validation";

function NumberField({
  id,
  label,
  value,
  min = 0,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min?: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="field-input"
      />
    </div>
  );
}

export function GameForm({
  game,
  mode,
}: {
  game?: GameEntry;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const { saveGame } = useAppData();
  const [form, setForm] = useState<GameFormValues>(toFormValues(game));
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const result = deriveResult(form.scoreFor, form.scoreAgainst);

  const submit = () => {
    const parsed = gameFormSchema.safeParse(form);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form values and try again.");
      return;
    }

    startTransition(() => {
      void (async () => {
        setError(null);
        await saveGame(parsed.data, game?.id);
        router.push("/dashboard");
      })();
    });
  };

  return (
    <>
      <ScreenHeader
        eyebrow={mode === "edit" ? "Edit game" : "Log game"}
        title={mode === "edit" ? "Update the match details" : "Add your latest match"}
        subtitle="Track the score, key mistakes, and a quick note while the game is still fresh."
      />

      <Panel className="px-4 py-5">
        <div className="grid gap-4">
          <div>
            <label htmlFor="playedOn" className="field-label">
              Date
            </label>
            <input
              id="playedOn"
              type="date"
              value={form.playedOn}
              onChange={(event) =>
                setForm((current) => ({ ...current, playedOn: event.target.value }))
              }
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="partnerName" className="field-label">
              Partner
            </label>
            <input
              id="partnerName"
              value={form.partnerName}
              onChange={(event) =>
                setForm((current) => ({ ...current, partnerName: event.target.value }))
              }
              placeholder="Jordan Lee"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="opponentOne" className="field-label">
              Opponent 1
            </label>
            <input
              id="opponentOne"
              value={form.opponentOne}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  opponentOne: event.target.value,
                }))
              }
              placeholder="Patel"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="opponentTwo" className="field-label">
              Opponent 2
            </label>
            <input
              id="opponentTwo"
              value={form.opponentTwo}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  opponentTwo: event.target.value,
                }))
              }
              placeholder="Gomez"
              className="field-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="scoreFor"
              label="Your score"
              value={form.scoreFor}
              onChange={(value) =>
                setForm((current) => ({ ...current, scoreFor: value }))
              }
            />
            <NumberField
              id="scoreAgainst"
              label="Opponents' score"
              value={form.scoreAgainst}
              onChange={(value) =>
                setForm((current) => ({ ...current, scoreAgainst: value }))
              }
            />
          </div>

          <div className="rounded-3xl bg-[color:var(--surface-muted)] px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink-soft)]">
              Result preview
            </p>
            <p className="mt-2 font-display text-2xl font-semibold text-slate-900">
              {result === "win" ? "Win" : "Loss"}
            </p>
            <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
              Result is derived automatically from the score so history stays consistent.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="missedBadServes"
              label="Missed bad serves"
              value={form.missedBadServes}
              onChange={(value) =>
                setForm((current) => ({ ...current, missedBadServes: value }))
              }
            />
            <NumberField
              id="netReturnErrors"
              label="Net return errors"
              value={form.netReturnErrors}
              onChange={(value) =>
                setForm((current) => ({ ...current, netReturnErrors: value }))
              }
            />
          </div>

          <div>
            <label htmlFor="notes" className="field-label">
              Notes
            </label>
            <textarea
              id="notes"
              value={form.notes}
              onChange={(event) =>
                setForm((current) => ({ ...current, notes: event.target.value }))
              }
              placeholder="What felt sharp? What broke down under pressure?"
              rows={5}
              className="field-input resize-none"
            />
          </div>

          {error ? (
            <div className="rounded-2xl bg-[color:var(--warning-soft)] px-4 py-3 text-sm text-[color:var(--warning)]">
              <p className="flex items-center gap-2 font-semibold">
                <AlertCircle className="h-4 w-4" />
                {error}
              </p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={submit}
            disabled={isPending}
            className="rounded-2xl bg-[color:var(--accent)] px-5 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-[color:var(--accent-alt)] disabled:cursor-wait disabled:opacity-80"
          >
            {isPending ? "Saving..." : mode === "edit" ? "Save changes" : "Save game"}
          </button>
        </div>
      </Panel>
    </>
  );
}

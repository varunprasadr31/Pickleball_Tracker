import { NextResponse } from "next/server";
import { z } from "zod";

import { getSupabaseServerClient } from "@/lib/supabase/server";

const coachPayloadSchema = z.object({
  summary: z.object({
    totalGames: z.number(),
    winRate: z.number(),
    gamesThisWeek: z.number(),
    topError: z.string(),
    recentTrend: z.string(),
  }),
  weeklyTrends: z.array(
    z.object({
      weekStart: z.string(),
      gamesPlayed: z.number(),
      winRate: z.number(),
      avgMissedBadServes: z.number(),
      avgNetReturnErrors: z.number(),
    }),
  ),
  recentGames: z.array(
    z.object({
      playedOn: z.string(),
      partnerName: z.string(),
      opponents: z.array(z.string()),
      scoreFor: z.number(),
      scoreAgainst: z.number(),
      missedBadServes: z.number(),
      netReturnErrors: z.number(),
      notes: z.string(),
    }),
  ),
  notes: z.array(z.string()),
});

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "You need to sign in to request AI coaching." }, { status: 401 });
    }
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      {
        error:
          "AI coaching is wired up but OPENAI_API_KEY is not configured yet. Rule-based suggestions are still active.",
      },
      { status: 503 },
    );
  }

  const payload = coachPayloadSchema.parse(await request.json());
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a concise pickleball coach. Return JSON with keys title, body, and priority. Keep the advice practical, encouraging, and grounded in the supplied stats only.",
        },
        {
          role: "user",
          content: JSON.stringify(payload),
        },
      ],
    }),
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: "The AI coaching request failed. Built-in suggestions are still available." },
      { status: 502 },
    );
  }

  const result = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };
  const content = result.choices?.[0]?.message?.content;

  if (!content) {
    return NextResponse.json(
      { error: "AI coaching returned an empty response." },
      { status: 502 },
    );
  }

  const parsedSuggestion = z
    .object({
      title: z.string(),
      body: z.string(),
      priority: z.enum(["high", "medium", "low"]).default("medium"),
    })
    .parse(JSON.parse(content));

  return NextResponse.json({
    suggestion: {
      ...parsedSuggestion,
      type: "ai",
    },
  });
}

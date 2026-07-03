import { DashboardView } from "@/components/dashboard/dashboard-view";

export default function DashboardPage() {
  return <DashboardView canRequestAiCoach={Boolean(process.env.OPENAI_API_KEY)} />;
}

import { createFileRoute } from "@tanstack/react-router";
import { Today } from "@/components/trade/today";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Today />;
}
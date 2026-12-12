import { createFileRoute } from "@tanstack/react-router";
import { TradePlatform } from "@/components/trade/platform";

export const Route = createFileRoute("/ask")({ component: Ask });

function Ask() {
  return <TradePlatform />;
}
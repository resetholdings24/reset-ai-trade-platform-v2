import { createFileRoute } from "@tanstack/react-router";
import { ProcurementPage } from "@/components/trade/procurement-page";

export const Route = createFileRoute("/procurement")({ component: Procurement });

function Procurement() {
  return <ProcurementPage />;
}
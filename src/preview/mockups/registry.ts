import { AppShellMockup, WaiterCardMockup } from "./sample-mockups.tsx";
import type { JSX } from "react";

type MockupId = "waiter-card-detail" | "fabric-app-shell";

interface MockupEntry {
  readonly app: string;
  readonly component: () => JSX.Element;
  readonly description: string;
  readonly id: MockupId;
  readonly status: "draft" | "ready";
  readonly title: string;
}

const MOCKUPS: readonly MockupEntry[] = [
  {
    app: "tkitchen",
    component: WaiterCardMockup,
    description: "Interactive card detail + stage selector + ship confirmation modal prototype.",
    id: "waiter-card-detail",
    status: "ready",
    title: "Waiter Board — Card Detail",
  },
  {
    app: "fabric",
    component: AppShellMockup,
    description: "Responsive search + environment filter bar with mounted surface cards.",
    id: "fabric-app-shell",
    status: "draft",
    title: "Fabric — Surface Directory",
  },
];

export { MOCKUPS };
export type { MockupEntry, MockupId };

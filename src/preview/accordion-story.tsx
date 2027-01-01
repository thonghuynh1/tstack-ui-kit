import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../index.ts";
import type { JSX } from "react";

function SingleModeExample(): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Single mode</span>
      <Accordion defaultValue={["tokens"]} type="single">
        <AccordionItem value="tokens">
          <AccordionTrigger>
            <span>Warm paper tokens</span>
            <Badge variant="info">Projections</Badge>
          </AccordionTrigger>
          <AccordionContent>
            <p className="text-xs text-muted-foreground">
              4-tier warm paper surfaces, lens focus ring, and 4-state semantic diff colors.
            </p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="portal">
          <AccordionTrigger>Floating portal layers</AccordionTrigger>
          <AccordionContent>
            <p className="text-xs text-muted-foreground">
              Dropdown, Popover, and Tooltip portal into document.body with viewport-clamped fixed positioning.
            </p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

function MultipleModeExample(): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Multiple mode</span>
      <Accordion defaultValue={["alpha", "beta"]} type="multiple">
        <AccordionItem value="alpha">
          <AccordionTrigger>Section A (open)</AccordionTrigger>
          <AccordionContent>
            <p className="text-xs text-muted-foreground">Multiple sections can stay expanded simultaneously.</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="beta">
          <AccordionTrigger>Section B (open)</AccordionTrigger>
          <AccordionContent>
            <p className="text-xs text-muted-foreground">Used directly by the Storybook sidebar rail.</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

function AccordionSection(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Accordion</CardTitle>
        <CardDescription>
          Collapsible compound disclosure sections (&lt;Accordion&gt;, &lt;AccordionItem&gt;, &lt;AccordionTrigger&gt;,
          &lt;AccordionContent&gt;) supporting single and multiple open panels.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SingleModeExample />
        <MultipleModeExample />
      </CardContent>
    </Card>
  );
}

export { AccordionSection };

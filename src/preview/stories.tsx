import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  Input,
  MultiSelect,
  SearchInput,
  Select,
  Textarea,
} from "../index.ts";
import type { BadgeVariant, ButtonSize, ButtonVariant, SelectItemOption } from "../index.ts";
import type { JSX } from "react";
import { Plus } from "../components/icons.tsx";
import { useState } from "react";

const BUTTON_VARIANTS: readonly ButtonVariant[] = ["default", "secondary", "outline", "ghost", "destructive"];
const BUTTON_SIZES: readonly ButtonSize[] = ["default", "sm", "icon"];
const BADGE_VARIANTS: readonly BadgeVariant[] = [
  "default",
  "secondary",
  "outline",
  "destructive",
  "success",
  "warning",
  "info",
  "moved",
];

const TARGET_OPTIONS: readonly SelectItemOption[] = [
  { label: "Waiter Board", value: "tkitchen" },
  { label: "Projections", value: "projections" },
  { label: "aiNho Web", value: "ainho" },
  { disabled: true, label: "Archived Surface", value: "archived" },
];

const TAG_OPTIONS: readonly SelectItemOption[] = [
  { label: "Tailwind v4", value: "tailwind" },
  { label: "Projections Tokens", value: "tokens" },
  { label: "Dark Mode", value: "dark-mode" },
  { label: "Accessible", value: "a11y" },
];

function buttonContent(variant: ButtonVariant, size: ButtonSize): JSX.Element | string {
  if (size === "icon") {
    return <Plus aria-hidden="true" className="size-4" />;
  }
  return `${variant} (${size})`;
}

function buttonAriaLabel(variant: ButtonVariant, size: ButtonSize): { readonly "aria-label"?: string } {
  if (size === "icon") {
    return { "aria-label": `${variant} icon action` };
  }
  return {};
}

function ButtonsSection(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Button</CardTitle>
        <CardDescription>Five variants across default, small, icon, and disabled states.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {BUTTON_VARIANTS.map((variant) => (
          <div className="flex flex-wrap items-center gap-2" key={variant}>
            {BUTTON_SIZES.map((size) => (
              <Button key={`${variant}-${size}`} size={size} variant={variant} {...buttonAriaLabel(variant, size)}>
                {buttonContent(variant, size)}
              </Button>
            ))}
            <Button disabled size="sm" variant={variant}>
              {variant} (disabled)
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function BadgesSection(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Badge</CardTitle>
        <CardDescription>Seven semantic and neutral status badges plus custom className overrides.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2">
        {BADGE_VARIANTS.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
        <Badge className="uppercase tracking-wider" variant="outline">
          custom override
        </Badge>
      </CardContent>
    </Card>
  );
}

function CardsSection(): JSX.Element {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card size="default">
        <CardHeader>
          <CardTitle>Card (default)</CardTitle>
          <CardDescription>Standard card spacing with header, body, and footer.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-foreground">Uses surface, border, and foreground tokens seamlessly.</p>
        </CardContent>
        <CardFooter className="justify-between text-xs text-muted-foreground">
          <span>Default footer</span>
          <Badge variant="success">Ready</Badge>
        </CardFooter>
      </Card>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Card (sm)</CardTitle>
          <CardDescription>Compact density for dense boards and panels.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-foreground">
            Reduced vertical and horizontal padding via data-size=&quot;sm&quot;.
          </p>
        </CardContent>
        <CardFooter className="justify-between text-xs text-muted-foreground">
          <span>Compact footer</span>
          <Badge variant="warning">Compact</Badge>
        </CardFooter>
      </Card>
    </div>
  );
}

function SearchInputField({
  onValueChange,
  value,
}: {
  readonly onValueChange: (next: string) => void;
  readonly value: string;
}): JSX.Element {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
      <span>Search Input</span>
      <SearchInput
        aria-label="Search Input"
        onValueChange={onValueChange}
        placeholder="Filter components or mockups..."
        value={value}
      />
    </label>
  );
}

function InputsSection(): JSX.Element {
  const [title, setTitle] = useState("Order #402");
  const [query, setQuery] = useState("projections");
  const [notes, setNotes] = useState("Verify light and dark contrast tokens.");
  return (
    <Card>
      <CardHeader>
        <CardTitle>Input, SearchInput &amp; Textarea</CardTitle>
        <CardDescription>
          Editable, searchable, and disabled form text controls with shared ring and border tokens.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          <span>Title</span>
          <Input
            aria-label="Title"
            onChange={(event) => {
              setTitle(event.target.value);
            }}
            placeholder="Enter title"
            value={title}
          />
        </label>
        <SearchInputField onValueChange={setQuery} value={query} />
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          <span>Disabled Input</span>
          <Input aria-label="Disabled Input" disabled readOnly value="Read-only locked field" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground md:col-span-2">
          <span>Notes</span>
          <Textarea
            aria-label="Notes"
            onChange={(event) => {
              setNotes(event.target.value);
            }}
            placeholder="Enter notes"
            value={notes}
          />
        </label>
      </CardContent>
    </Card>
  );
}

function SelectionSection(): JSX.Element {
  const [selectedSurface, setSelectedSurface] = useState("projections");
  const [selectedTags, setSelectedTags] = useState<string[]>(["tailwind", "tokens"]);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Select &amp; MultiSelect</CardTitle>
        <CardDescription>Single-value and multi-value combobox selection backed by @ui-sdk/react.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">Target Surface</span>
          <Select
            aria-label="Target Surface"
            items={TARGET_OPTIONS}
            onValueChange={setSelectedSurface}
            placeholder="Choose a surface"
            value={selectedSurface}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">Capabilities</span>
          <MultiSelect
            aria-label="Capabilities"
            emptyText="No matching capabilities."
            items={TAG_OPTIONS}
            onValueChange={setSelectedTags}
            placeholder="Add capabilities"
            value={selectedTags}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function DialogSection(): JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dialog</CardTitle>
        <CardDescription>Accessible modal overlay with backdrop, close button, and footer actions.</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">Open the modal dialog to inspect floating surface tokens.</p>
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          Open Dialog
        </Button>
        <Dialog
          description="Confirm the preview configuration before publishing."
          footer={
            <>
              <Button
                onClick={() => {
                  setOpen(false);
                }}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setOpen(false);
                }}
              >
                Confirm
              </Button>
            </>
          }
          onOpenChange={setOpen}
          open={open}
          title="Preview Dialog"
        >
          <p className="text-sm text-foreground">
            Modal content uses popover, border, and shadow-float tokens across light and dark modes.
          </p>
        </Dialog>
      </CardContent>
    </Card>
  );
}

export { BadgesSection, ButtonsSection, CardsSection, DialogSection, InputsSection, SelectionSection };

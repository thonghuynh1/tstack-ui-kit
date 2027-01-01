import type { ComponentProps, JSX, ReactNode } from "react";

type IconProps = ComponentProps<"svg">;

function IconFrame({ children, ...props }: IconProps & { readonly children: ReactNode }): JSX.Element {
  return (
    <svg
      fill="none"
      height="24"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      width="24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {children}
    </svg>
  );
}

function Check(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M20 6 9 17l-5-5" />
    </IconFrame>
  );
}

function ChevronDown(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="m6 9 6 6 6-6" />
    </IconFrame>
  );
}

function Moon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </IconFrame>
  );
}

function Plus(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </IconFrame>
  );
}

function Sun(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </IconFrame>
  );
}

function CloseIcon(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </IconFrame>
  );
}

function Search(props: IconProps): JSX.Element {
  return (
    <IconFrame {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </IconFrame>
  );
}

export { Check, ChevronDown, CloseIcon, Moon, Plus, Search, Sun };

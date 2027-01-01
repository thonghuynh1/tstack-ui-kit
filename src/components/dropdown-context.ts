import { createContext, useContext } from "react";

interface MutableElementRef<ElementType extends HTMLElement> {
  current: ElementType | null;
}

interface DropdownContextValue {
  readonly close: () => void;
  readonly contentRef: MutableElementRef<HTMLDivElement>;
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
  readonly toggle: () => void;
  readonly triggerRef: MutableElementRef<HTMLButtonElement>;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdownContext(): DropdownContextValue {
  const ctx = useContext(DropdownContext);
  if (ctx === null) {
    throw new Error("Dropdown subcomponents must be rendered inside <Dropdown>");
  }
  return ctx;
}

export { DropdownContext, useDropdownContext };

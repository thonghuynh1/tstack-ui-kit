import type { MockupRecord, MockupSpec } from "./json-types.ts";
import {
  applyCreateJson,
  applyDeleteJson,
  applyDraftEdit,
  applyImportJson,
  applyRestore,
  applySelect,
  applySnapshot,
  applyToggleStatus,
  createInitialStudioState,
} from "./studio-reducers.ts";
import {
  deleteFabricMockup,
  mergeRemoteRecords,
  pullFabricMockups,
  pushFabricMockup,
  saveStoredRecords,
} from "./mockup-store.ts";
import { useEffect, useState } from "react";
import type { StudioCoreState } from "./studio-reducers.ts";
import { formatSpecJson } from "./json-handoff.ts";

const FIRST_INDEX = 0;
const EMPTY_COUNT = 0;
const BACKGROUND_TASKS = new WeakSet<Promise<void>>();

function resolveActiveRecord(items: readonly MockupRecord[], activeSlug: string): MockupRecord | null {
  const found = items.find((item) => item.current.meta.slug === activeSlug);
  if (found) {
    return found;
  }
  return items[FIRST_INDEX] ?? null;
}

function enqueueTask(task: Promise<void>): void {
  BACKGROUND_TASKS.add(task);
}

function pushRecordAsync(record: MockupRecord, setFabricMessage: (msg: string) => void): void {
  setFabricMessage("Saving...");
  async function run(): Promise<void> {
    const ok = await pushFabricMockup(record);
    if (ok) {
      setFabricMessage("Saved to API / specs");
    } else {
      setFabricMessage("Saved in browser only");
    }
  }
  enqueueTask(run());
}

function deleteRecordAsync(slug: string): void {
  async function run(): Promise<void> {
    await deleteFabricMockup(slug);
  }
  enqueueTask(run());
}

function useFabricLoad(setCore: (updater: (cur: StudioCoreState) => StudioCoreState) => void): void {
  useEffect(() => {
    let mounted = true;
    async function load(): Promise<void> {
      const remote = await pullFabricMockups();
      if (mounted && remote !== null && remote.length > EMPTY_COUNT) {
        setCore((current) => {
          const merged = mergeRemoteRecords(current.records, remote);
          saveStoredRecords(merged);
          return { ...current, records: merged };
        });
      }
    }
    enqueueTask(load());
    return (): void => {
      mounted = false;
    };
  }, [setCore]);
}

interface StudioController {
  readonly activeRecord: MockupRecord | null;
  readonly core: StudioCoreState;
  readonly createJson: () => void;
  readonly deleteJson: (slug: string) => void;
  readonly editDraft: (nextText: string) => void;
  readonly formatDraft: (spec: MockupSpec) => void;
  readonly importJson: (rawText: string) => void;
  readonly items: readonly MockupRecord[];
  readonly pushFabric: (record: MockupRecord) => void;
  readonly restoreVersion: (slug: string, revNumber: number) => void;
  readonly saveVersion: (slug: string, note: string) => void;
  readonly selectItem: (record: MockupRecord) => void;
  readonly toggleEditor: () => void;
  readonly toggleStatus: (spec: MockupSpec) => void;
}

function useStudioController(): StudioController {
  const [core, setCore] = useState<StudioCoreState>(createInitialStudioState);
  useFabricLoad(setCore);

  const items = core.records;
  const activeRecord = resolveActiveRecord(items, core.activeSlug);

  return {
    activeRecord,
    core,
    createJson(): void {
      setCore(applyCreateJson);
    },
    deleteJson(slug: string): void {
      setCore((cur) => applyDeleteJson(cur, slug));
      deleteRecordAsync(slug);
    },
    editDraft(nextText: string): void {
      setCore((cur) => applyDraftEdit(cur, nextText));
    },
    formatDraft(spec: MockupSpec): void {
      setCore((cur) => ({ ...cur, draftText: formatSpecJson(spec), parseError: null }));
    },
    importJson(rawText: string): void {
      setCore((cur) => applyImportJson(cur, rawText));
    },
    items,
    pushFabric(record: MockupRecord): void {
      pushRecordAsync(record, (fabricMessage) => {
        setCore((cur) => ({ ...cur, fabricMessage }));
      });
    },
    restoreVersion(slug: string, revNumber: number): void {
      setCore((cur) => applyRestore(cur, slug, revNumber));
    },
    saveVersion(slug: string, note: string): void {
      setCore((cur) => applySnapshot(cur, slug, note));
    },
    selectItem(record: MockupRecord): void {
      setCore((cur) => applySelect(cur, record));
    },
    toggleEditor(): void {
      setCore((cur) => ({ ...cur, showEditor: !cur.showEditor }));
    },
    toggleStatus(spec: MockupSpec): void {
      setCore((cur) => applyToggleStatus(cur, spec));
    },
  };
}

export { useStudioController };

import type { DrawerTab, ToolsSubtab } from '@/typings';

export interface AppHooks {
  applyAll: () => void;
  refreshDrawer: () => void;
  openDrawer: () => void;
  openDrawerToTab: (tab: DrawerTab, subtab?: ToolsSubtab) => void;
  scheduleCloudPush: () => void;
  bindListScrollWatcher: (sc: HTMLElement) => void;
  renderFolderView: () => void;
  mountInfoPanelActions: () => void;
  mountChatNoteButton: () => void;
  mountComposerSnippetButton: () => void;
  toggleBulkSelectMode: () => void;
  isBulkSelectMode: () => boolean;
  toggleFormatPopover: (mode?: 'composer' | 'selection') => void;
}

const noop = () => {};

export const hooks: AppHooks = {
  applyAll: noop,
  refreshDrawer: noop,
  openDrawer: noop,
  openDrawerToTab: noop,
  scheduleCloudPush: noop,
  bindListScrollWatcher: noop,
  renderFolderView: noop,
  mountInfoPanelActions: noop,
  mountChatNoteButton: noop,
  mountComposerSnippetButton: noop,
  toggleBulkSelectMode: noop,
  isBulkSelectMode: () => false,
  toggleFormatPopover: noop,
};

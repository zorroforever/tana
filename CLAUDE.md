# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Tana is an Electron-based desktop pet application (a slime companion) built with Vue 3, providing workplace companionship, periodic reminders, and a journaling system with AI-powered daily summaries. The project uses an aggressive modern tech stack (Vue 3.5, Vite 7, TailwindCSS 4.1, Electron 39, TypeScript 5.9) and deliberately avoids backwards compatibility.

## Build System & Package Manager

**This project uses Bun**, not npm. All commands use `bun` or `bunx`:

- `bun install` - Install dependencies
- `bun run dev` - Start development mode (parallel: Vite + main process + Electron)
- `bun run build` - Build both renderer and main process
- `bun run make` - Build and package for current platform (calls `electron-forge make`)
- `bun run lint` / `bun run lint:fix` - ESLint checks
- `bun run format` / `bun run format:check` - Prettier formatting
- `bun run typecheck` - Type check both renderer and main process

Individual development processes:
- `bun run dev:vite` - Frontend dev server only
- `bun run dev:main` - Watch and compile main process only
- `bun run dev:electron` - Launch Electron only

Debug launch parameters:
- `--open-journal-input` - Open quick input window
- `--open-journal-report` - Open daily report window

## Architecture

### Process Model

**Main Process** (`src/main/`):
- Entry: `main.ts` - App lifecycle, window creation, tray setup
- `windowManager.ts` - Manages three window types: main pet window, journal input, journal report
- `trayManager.ts` - System tray icon and menu
- `config.ts` - Loads/manages `~/.tana/config.json` (user config, auto-generated from `appConfig.json` template)
- `ipcHandlers.ts` - Registers all IPC handlers
- `preload.ts` - Preload bridge exposing APIs to renderer (via `contextBridge`)
- `reminderScheduler.ts` - Timer-based reminder scheduler
- `services/` - Modular services (notifications, journal storage, AI summary, scheduling)

**Renderer Process** (`src/renderer/`):
- Vue 3 SPA with three main views:
  - `PetView.vue` - Main window with Pixi.js pet rendering
  - `JournalQuickInputView.vue` - Quick note input (triggered by hotkey)
  - `JournalReportView.vue` - Daily summary viewer with calendar
- Communication with main process only through `window.electronAPI` (defined in preload)

**Shared Layer** (`src/shared/`):
- `constants.ts` - IPC channel names, window dimensions
- Type definitions: `configTypes.d.ts`, `journalTypes.d.ts`, `reminderTypes.d.ts`

### Key Data Flows

**Configuration**:
1. Default template: `src/main/appConfig.json`
2. Runtime config: `~/.tana/config.json` in user home directory
3. Auto-created on first launch if missing
4. Loaded by `config.ts`, no merging/migration logic (aggressive stance)

**Journal System**:
1. Files stored in `userData/journal/journal-YYYY-M-D.json`
2. Each file contains `JournalDay` with entries array and optional summary
3. Quick input triggered by configurable hotkey (default: Alt+J)
4. Daily AI summary scheduled at configured time (default: 21:00)
5. Summary generation uses AI SDK with OpenAI-compatible provider

**Reminders**:
1. `ReminderScheduler` runs on configurable base interval
2. Each module tracks elapsed time, triggers when interval reached
3. Messages support template variables (e.g., `{{earnedMoney}}` for salary type)
4. System notifications sent via `services/notifications.ts`

### IPC Communication Pattern

All IPC channels must follow this pattern:

1. **Define channel** in `src/shared/constants.ts`:
   ```ts
   export const IPC_CHANNELS = {
     MY_CHANNEL: 'namespace:action',
   };
   ```

2. **Register handler** in `src/main/ipcHandlers.ts`:
   ```ts
   ipcMain.handle(IPC_CHANNELS.MY_CHANNEL, async (_event, arg) => {
     return doSomething(arg);
   });
   ```

3. **Expose to renderer** in `src/main/preload.ts`:
   ```ts
   const electronAPI = {
     myAction: (arg) => ipcRenderer.invoke(IPC_CHANNELS.MY_CHANNEL, arg),
   };
   ```

4. **Use in renderer**:
   ```ts
   const result = await window.electronAPI.myAction(arg);
   ```

## Code Standards

**Type Safety**:
- Strict TypeScript, avoid `any`
- Shared types live in `src/shared/`
- Main and renderer have separate `tsconfig.json` files

**Documentation**:
- Public classes/functions require concise Chinese JSDoc describing purpose
- Do NOT document parameters and return values
- Example:
  ```ts
  /**
   * 加载应用配置。
   */
  export async function loadAppConfig(): Promise<AppConfig> { ... }
  ```

**Styling**:
- Prefer TailwindCSS utilities
- Avoid creating separate style files
- Use reka-ui components for UI primitives

**Aggressive Compatibility Stance**:
- Do NOT add legacy support, migrations, or backwards compatibility
- Prefer deleting/overwriting old code over normalization
- Assume latest config structures and behaviors
- No `_unusedVar` renaming, re-exports, or `// removed` comments

**Module Organization**:
- Keep concerns separated by module
- Don't cross boundaries (e.g., renderer shouldn't import main code directly)
- Use IPC bridge for all cross-process communication

## Development Workflow

1. Read existing code before proposing changes
2. Run `bun run lint` and `bun run format` before committing
3. When adding config fields:
   - Update `src/main/appConfig.json`
   - Update type in `src/shared/configTypes.d.ts`
   - Update loader logic in `src/main/config.ts` if needed
4. Keep shared contracts aligned - update `src/shared/` when main or renderer logic changes
5. Use Conventional Commits for commit messages

## Critical File Locations

- User config: `~/.tana/config.json` (delete to regenerate)
- Journal data: `userData/journal/journal-*.json`
- Main entry: `src/main/main.ts`
- Renderer entry: `src/renderer/main.ts`
- Preload bridge: `src/main/preload.ts`
- Default config template: `src/main/appConfig.json`

## Vite Configuration Notes

- Root: `src/renderer/`
- Output: `dist/renderer/`
- Alias: `@` → `src/renderer/`
- Dev server: `localhost:5173`
- Main process compiles separately via TypeScript

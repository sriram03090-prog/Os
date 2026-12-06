# NOVA Files (`:nova-files`)

Native Android file manager (`applicationId = "org.novaos.files"`) built with Kotlin, Android Storage Access Framework (SAF), `DocumentFile`, Material 3, ViewBinding, and `:nova-design-tokens`.

## Features

- **Storage Access Framework (SAF)**: Uses `ActivityResultContracts.OpenDocumentTree` and `takePersistableUriPermission` so users explicitly choose which folder to grant access to. Requests **zero** broad storage permissions (`MANAGE_EXTERNAL_STORAGE` / legacy external storage).
- **Hierarchical Folder Browsing**: Drill into subfolders with live breadcrumb paths and a thumb-reachable `Up` navigation control.
- **Filtering & Sorting**: Filter by `All`, `Folders`, `Documents`, `Images`, and `Media`, and sort by `Name (A–Z)`, `Newest first`, or `Largest first` (keeping folders grouped first).
- **Safe File Actions (Long-Press)**:
  - **Details**: Displays name, MIME type, formatted size, modified timestamp, and read/write permission status.
  - **Share**: Shares files with `Intent.ACTION_SEND` and `FLAG_GRANT_READ_URI_PERMISSION`.
  - **Rename** (when `canWrite`): Validates against empty names and path separators before renaming via `DocumentFile.renameTo`.
  - **Delete** (when `canWrite`): Prompts for explicit confirmation before deleting via `DocumentFile.delete`.
- **Permission & Error Recovery**: Detects missing or revoked SAF tree grants and presents a clear prompt to choose a folder again.

## Build & Test

```bash
cd android
gradle :nova-files:testDebugUnitTest :nova-files:lintDebug :nova-files:assembleDebug
```

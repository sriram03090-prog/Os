# Changelog

All notable changes to the NOVA OS project are documented in this file.  
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.1.0-alpha] — 2026-12-05 — Native Android Multi-Module Expansion

### Added
- **Shared Design System Library (`android/nova-design-tokens`):** Created reusable Android library module (`org.novaos.design`) providing NOVA Light/Dark themes (`Theme.Nova.DayNight`, `Theme.Nova.Light`, `Theme.Nova.Dark`), color palette, typography styles, spacing/corner-radius/elevation/touch-target dimensions, motion integer tokens, reusable card drawables, Kotlin helpers (`NovaThemeMode`, `NovaIconShape`, `NovaMotionTokens`, `NovaThemeController`), JUnit 4 tests, and module documentation.
- **NOVA Settings (`android/nova-settings`):** Created standard companion settings application (`org.novaos.settings`) with local NOVA theme selection, public Android Settings shortcuts (Display, Wallpaper, Wi-Fi, Bluetooth, Airplane Mode, Sound, Storage, About Phone), live `StatFs` internal storage summary, device/Android version info, transparent non-privileged disclosure, JUnit 4 tests, and module README.
- **NOVA Calculator (`android/nova-calculator`):** Created native Kotlin calculator (`org.novaos.calculator`) powered by a pure immutable `BigDecimal` arithmetic engine (`+`, `−`, `×`, `÷`, decimals, `%`, `±`, delete, clear, divide-by-zero recovery), persistent calculation history (up to 25 entries), accessible NOVA keypad UI, JUnit 4 tests, and module README.
- **NOVA Files (`android/nova-files`):** Created Android Storage Access Framework (SAF) file manager (`org.novaos.files`) using `ActivityResultContracts.OpenDocumentTree` and `androidx.documentfile` with folder hierarchy navigation, category filtering (`All`, `Folders`, `Documents`, `Images`, `Media`), sorting (`Name`, `Newest`, `Largest`), file details, validated rename (where writeable), delete with confirmation (where writeable), share via `ACTION_SEND`, zero broad storage permissions, JUnit 4 tests, and module README.

### Changed
- **NOVA Launcher (`android/nova-launcher`):** Integrated `:nova-design-tokens` (removed duplicated color/card XML resources), added persistent Favorites Dock (up to 4 pinned apps via long-press), live Light/Dark/System theme switching, Squircle/Circle/Rounded icon shape customization, local `SharedPreferences` persistence, error/retry states, TalkBack accessibility labels, responsive 4/6-column layout, and JUnit 4 tests for dock & appearance logic.
- **Android CI & Gradle Root (`android/`, `.github/workflows/android-ci.yml`):** Added `com.android.library` plugin to root `build.gradle.kts`, registered all 5 modules in `settings.gradle.kts`, added `android-actions/setup-android@v3` (`platforms;android-35`, `build-tools;35.0.0`), expanded CI to run `testDebugUnitTest`, `lintDebug`, and `assembleDebug` across all 5 modules, and configured multi-APK + test/lint report artifact uploads.
- **Documentation:** Updated `README.md`, `PROJECT-STATUS.md`, `CHANGELOG.md`, and `android/README.md` with honest build/test status, smartphone-only CI workflow steps, and updated roadmap.

### Preserved
- Preserved the complete working **NOVA OS 1.0 Interactive PWA Prototype** (`src/`, `public/`, `vite.config.ts`) and all AOSP architecture/design/device specifications untouched.

---

## [1.0.1-bootstrap] — 2026-12-05 — AOSP Engineering Bootstrap (Phases 1–3)

### Added
- **Phase 1 (Repository Audit):** Added `PROJECT-STATUS.md`, `README.md`, and `CHANGELOG.md`.
- **Phase 2 (NOVA Design System):** Added `docs/design/NOVA-DESIGN-SYSTEM.md` defining NOVA's original design system and specifications for all 10 core OS surfaces.
- **Phase 3 (Initial NOVA Launcher):** Added initial `android/nova-launcher` module and `.github/workflows/android-ci.yml`.
- **Phases 4–8 Documentation:** Added `docs/architecture/ARCHITECTURE-AND-AOSP-INTEGRATION.md`, `docs/build/BUILD-ENVIRONMENT-AND-CLOUD-WORKFLOW.md`, and `docs/devices/DEVICE-SUPPORT-AND-QUALITY-RELEASE.md`.

---

## [1.0.0-pwa] — 2026-12-05

### Added
- Initial **NOVA OS 1.0** multi-device Progressive Web App prototype: Lock Screen with Demo PIN, multi-page Home Screen with widgets/folders/dock/long-press customization, searchable categorized App Drawer, Quick Settings & Notification Centre visual prototypes, 8 functional local-storage tools, personalization settings, and offline VitePWA service worker + manifest icons.

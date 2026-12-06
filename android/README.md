# NOVA OS — Native Android Modules (`android/`)

This directory houses the independently testable, open-source **Kotlin** Android library and application modules built during **Phase 3** of NOVA OS development.

> **Important Scope Distinction:** Every app module in `android/` is currently built as a **standard user-installable Android app** using public Android SDK APIs so it can be compiled in CI and tested directly on any regular Android smartphone (Android 8.0 / API 26+). None of these modules claim privileged OS permissions or replace Android's SystemUI/Settings framework until Phase 4 AOSP system-image integration (`Android.bp` + `privapp-permissions`).

## Modules

| Module | Package / Namespace | Type | Status |
| :--- | :--- | :--- | :--- |
| `:nova-design-tokens` | `org.novaos.design` | Android Library | Implemented (themes, tokens, Kotlin helpers, JUnit 4 tests) — **awaiting GitHub Actions CI run** |
| `:nova-launcher` | `org.novaos.launcher` | Android App (`HOME`) | Expanded (Favorites Dock, search, themes, icon shapes, JUnit 4 tests) — **awaiting GitHub Actions CI run** |
| `:nova-settings` | `org.novaos.settings` | Android App | Implemented (NOVA theme, `StatFs` storage, public system shortcuts, JUnit 4 tests) — **awaiting GitHub Actions CI run** |
| `:nova-calculator` | `org.novaos.calculator` | Android App | Implemented (`BigDecimal` engine, history, NOVA keypad, JUnit 4 tests) — **awaiting GitHub Actions CI run** |
| `:nova-files` | `org.novaos.files` | Android App (SAF) | Implemented (`OpenDocumentTree` + `DocumentFile`, filter/sort/rename/delete/share, JUnit 4 tests) — **awaiting GitHub Actions CI run** |
| `:nova-clock` | `org.novaos.clock` | Android App | Planned next milestone |
| `:nova-wallpaper` | `org.novaos.wallpaper` | Android App | Planned next milestone |
| `:nova-setup-wizard` | `org.novaos.setupwizard` | Android App | Planned next milestone |

---

## Smartphone-Only Workflow (No Computer Required)

If you are developing NOVA OS directly from an Android smartphone:

1. **Edit or review files on GitHub:** Open your repository in the GitHub Android app or a mobile browser (`github.com`) to inspect or edit files in `android/`.
2. **Trigger Android CI automatically:** Every push or pull request touching `android/**` runs `.github/workflows/android-ci.yml` on free GitHub Actions Ubuntu runners. You can also trigger it manually from the **Actions -> Android Native CI -> Run workflow** button.
3. **Check real build, test, and lint logs:** Inspect the workflow steps (`Run unit tests`, `Run Android Lint`, `Assemble debug APKs`) and download `nova-android-reports` if any check needs fixing.
4. **Install debug APKs on your phone:** Download the `nova-android-debug-apks` ZIP artifact from a passing Actions run, unzip it in your phone's file manager, and install any of the 4 debug APKs (`nova-launcher`, `nova-settings`, `nova-calculator`, `nova-files`) to test directly on Android.

> **Important Limit:** Free GitHub Actions runners are well-suited for building and testing these Phase 3 Kotlin/Gradle modules, but **cannot** perform a full standard AOSP OS build (which requires a 64-bit Linux machine with 400 GB+ SSD and 32 GB+ RAM).

---

## Local / Linux / Codespaces CLI Build

Requires **JDK 17**, **Android SDK Platform 35** (`ANDROID_HOME` configured), and **Gradle 8.10.2+**:

```bash
cd android

# Run all unit tests across all 5 modules
gradle testDebugUnitTest --stacktrace

# Run Android Lint across all 5 modules
gradle lintDebug --stacktrace

# Build library AAR + all 4 debug APKs
gradle assembleDebug --stacktrace
```

### Debug APK Output Paths
- `android/nova-launcher/build/outputs/apk/debug/nova-launcher-debug.apk`
- `android/nova-settings/build/outputs/apk/debug/nova-settings-debug.apk`
- `android/nova-calculator/build/outputs/apk/debug/nova-calculator-debug.apk`
- `android/nova-files/build/outputs/apk/debug/nova-files-debug.apk`

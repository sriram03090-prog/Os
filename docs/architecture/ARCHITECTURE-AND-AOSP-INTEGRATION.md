# NOVA OS — Architecture & AOSP Integration Plan (Phase 4)

**Primary Reference:** Official Android Open Source Project documentation (`https://source.android.com/`)  
**Architectural Rule:** Keep all NOVA OS code, themes, overlays, and applications strictly separated from upstream AOSP repositories wherever practical so monthly Android Security Bulletins (ASBs) and major Android upgrades remain maintainable.  
**Strict Honesty Rule:** This document uses only verified AOSP mechanisms (`repo`, Soong `Android.bp`, `product_specific` partitions, RRO overlays, `privapp-permissions`, `update_engine`, `ota_from_target_files`) and **never invents proprietary vendor blobs, device trees, or unverified lunch targets**.

---

## 1. AOSP Source Strategy

1. **Upstream Base:** Track official AOSP release tags (`android-<version>.0.0_r<rev>`) via Google's `platform/manifest` (`https://android.googlesource.com/platform/manifest`) rather than drifting on unpinned `aosp-main` snapshots for user-facing builds.
2. **Local Manifest Overlay (`.repo/local_manifests/nova.xml`):**
   - Pull upstream AOSP cleanly with `repo init` + `repo sync -c -j<N>`.
   - Add NOVA-owned repositories into dedicated paths via a local manifest:
     - `vendor/nova/` — NOVA product makefiles, RRO overlays, permissions XML, build flags.
     - `packages/apps/NovaLauncher/` — Native NOVA Launcher (`android/nova-launcher` synced or mirrored).
     - `packages/apps/NovaFiles/`, `NovaClock/`, `NovaCalculator/`, `NovaWallpaper/`, `NovaSetupWizard/` — Native NOVA apps.
3. **Minimal Upstream Patch Policy:**
   - Avoid modifying `frameworks/base` unless an OS feature genuinely cannot be achieved via Runtime Resource Overlays (RROs), standard Android SDK/System APIs, or pluggable services.
   - Any unavoidable upstream patch must be tracked as a small, documented patch series with commit rationale so it rebases cleanly across security releases.

---

## 2. Build & Product Configuration Plan

AOSP uses **Soong (`Android.bp`)** for module definitions and product makefiles (`*.mk`) for assembling partitions.

### Partition Placement Policy (Project Treble Compliant)
- Place NOVA customizations on the **`/product`** partition (`product_specific: true` in `Android.bp`) or **`/system_ext`** (`system_ext_specific: true`) rather than modifying core `/system` or `/vendor` whenever possible.
- This preserves Google's Generic System Image (GSI) / Treble boundary between framework and hardware vendor implementations.

### Product Makefile Layering (`vendor/nova/config/common.mk`)
Once an officially supported AOSP device tree is chosen (Phase 6), a NOVA product configuration inherits the upstream AOSP device product makefile and appends NOVA packages via `PRODUCT_PACKAGES`:
- NOVA applications (`NovaLauncher`, `NovaCalculator`, `NovaClock`, `NovaFiles`, `NovaWallpaper`)
- NOVA Runtime Resource Overlays (`NovaFrameworkOverlay`, `NovaSystemUIOverlay`, `NovaSettingsOverlay`)
- NOVA privileged permission allowlist XMLs (`privapp-permissions-nova.xml`)

> **Important:** Exact product/lunch target names will only be finalized after verifying the chosen reference device's upstream AOSP target in `source build/envsetup.sh && lunch`. Initial AOSP bring-up starts with official AOSP **Cuttlefish** (`aosp_cf_x86_64_only_phone-userdebug`).

---

## 3. SystemUI & Framework Customization Plan (RRO-First)

Per official AOSP guidance (`source.android.com/docs/core/runtime/rros`), NOVA customizes **Framework (`android`)** and **SystemUI (`com.android.systemui`)** using **Static Runtime Resource Overlays (RROs)** first before touching Java/Kotlin SystemUI source code.

### Stage A — Zero-Patch RRO Customization
- **Framework RRO (`org.novaos.overlay.framework` targeting `android`):**
  - Default icon mask shape (`config_icon_mask`) for NOVA squircle adaptive icons.
  - Default corner radius tokens (`config_dialogCornerRadius`, `config_buttonCornerRadius`).
  - Default font family configuration (open-source Plus Jakarta Sans / DM Sans).
- **SystemUI RRO (`org.novaos.overlay.systemui` targeting `com.android.systemui`):**
  - Quick Settings tile corner radius, spacing, and color tokens (`colors.xml`, `dimens.xml`).
  - Notification card radius, padding, and Light/Dark surface contrast.
  - Status bar icon spacing and default QS tile order (`quick_settings_tiles_default`).

### Stage B — Controlled SystemUI Source Integration (Only Where RROs Cannot Reach)
- Behavioral changes (e.g., NOVA bottom-reach Quick Settings layout, custom Lock Screen clock layouts, custom Power Menu / Volume Panel interactions) live in a dedicated NOVA SystemUI extension/fork cleanly branched from the pinned AOSP release tag, tested against Cuttlefish first.
- Verification via `adb shell cmd overlay list --user current` and `adb shell cmd overlay dump <package>`.

---

## 4. NOVA System-App Integration & Privileged Permissions

### Ordinary Apps vs. Privileged Apps (Strict Separation)
- **Phase 3 (Standalone Gradle Apps):** All apps built under `android/` are **standard user-installable Android apps** targeting the public Android SDK (`sdk_version: "current"`). They do **not** claim or require privileged OS permissions.
- **Phase 4 (AOSP System Integration):**
  - Standard user apps (`NovaCalculator`, `NovaClock`, `NovaFiles`, `NovaWallpaper`) belong in `/product/app/` (`product_specific: true`, `privileged: false`).
  - Only components that genuinely require signature/privileged Android APIs (such as `NovaSetupWizard`, `NovaSettings` system integration, or `NovaLauncher` Recents/QuickStep integration via `STATUS_BAR_SERVICE` / `MANAGE_ACTIVITY_TASKS`) belong in `/product/priv-app/` (`privileged: true`, `certificate: "platform"`).

### Mandatory Privileged Permission Allowlisting (Android 9+)
Per AOSP rules, every privileged permission requested by a `/product/priv-app/` APK **must** be explicitly allowlisted in an XML file on the **same `/product` partition** (`/product/etc/permissions/privapp-permissions-nova.xml`) packaged via a `prebuilt_etc` module in `Android.bp` and referenced via `required: [...]`. Missing entries fail AOSP build-time/boot-time verification and cause bootloops.

---

## 5. Security & SELinux Architecture

- **SELinux Enforcing Always:** NOVA OS builds must run with SELinux in `enforcing` mode. Never disable SELinux (`permissive`) to silence denials.
- **Verified Boot (AVB 2.0):** Release builds for supported devices must use proper release-keys signing (never `test-keys` for public releases) and support Verified Boot where the reference hardware permits custom AVB public keys.
- **Zero Hardcoded Secrets:** Release signing keys (`releasekey`, `platform`, `shared`, `media`, `networkstack`) are never committed to GitHub.

---

## 6. Update Architecture (Virtual A/B Seamless OTA)

NOVA OS adopts AOSP's native **A/B (Virtual A/B) seamless update pipeline**:
1. **Build Target Files:** Compile signed release artifacts using `m dist` to produce `*-target_files-*.zip`.
2. **Generate OTA Packages:** Use AOSP's official `build/make/tools/releasetools/ota_from_target_files` to generate:
   - Full OTA packages (`payload.bin` + metadata)
   - Incremental delta OTAs (`-i previous-target-files.zip`)
3. **On-Device Delivery:** A lightweight open-source NOVA Updater app streams verified HTTPS payloads directly to AOSP's native `update_engine` daemon (`system/update_engine`), writing to the inactive A/B slot in the background with automatic bootloader rollback via the `boot_control` HAL if the updated slot fails to boot.

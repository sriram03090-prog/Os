# NOVA OS — Device Support, Quality/Security & Release Engineering (Phases 6–8)

---

## Phase 6 — Device Support Selection Process

NOVA OS will **not** attempt multi-device ROM bring-up prematurely and will **never** assume compatibility across models from the same manufacturer (chipsets, bootloaders, kernel branches, and vendor HALs differ even between sibling models).

### Stage 0: Virtual Reference Device (Mandatory First Target)
- **Target:** Official AOSP **Cuttlefish** (`aosp_cf_x86_64_only_phone-userdebug`) running on KVM Linux.
- **Purpose:** Verify NOVA RRO overlays, SystemUI integration, `privapp-permissions`, SELinux policy, Setup Wizard, and Virtual A/B `update_engine` OTAs with zero hardware bricking risk before touching physical hardware.

### Stage 1: First Physical Reference Device Selection Criteria
Before adding any physical Android phone to NOVA OS, it must pass **all 5 mandatory gates**:
1. **Documented AOSP Support:** Listed in official AOSP supported devices (`source.android.com/docs/setup/build/running`) or backed by verifiable, open-source device trees.
2. **Available Device Configuration & Vendor Binaries:** Official downloadable vendor/OEM binaries matching the exact AOSP release tag (for example, an officially supported Google Pixel model with published Google driver binaries and factory images).
3. **Suitable Kernel Source:** Official GKI (Generic Kernel Image) + device kernel module sources publicly available under GPLv2.
4. **Hardware Feature Parity:** Documented working bring-up for Display, Touch, Audio, Wi-Fi, Bluetooth, Cellular/RIL, Camera, GPS, Biometrics, and `boot_control` HAL.
5. **Recoverable Development Setup:** Officially unlockable bootloader (`fastboot flashing unlock`) and publicly downloadable factory rescue images so the device can always be restored cleanly to stock.

### Compatibility Matrix (Initial Baseline)

| Device | Target / Codename | Bootloader Unlock | Kernel & Vendor Source | A/B Seamless OTA | Current Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| AOSP Cuttlefish (Virtual) | `aosp_cf_x86_64_only_phone` | N/A (KVM Virtual) | Upstream AOSP | Supported | **Planned First AOSP Target** |
| First Physical Reference Device | *TBD after Linux host & Cuttlefish pass* | Must be officially unlockable | Must have published vendor blobs + factory image | Required | **Not Selected Yet** |

---

## Phase 7 — Quality & Security Assurance Framework

No experimental build may ever be labeled or distributed as a stable release.

### Testing Gates by Layer
1. **Unit Testing (Automated in CI — Active Now):**
   - Pure Kotlin business logic (`AppFilterLogicTest`, future calculator/clock/file logic) verified via `gradle testDebugUnitTest` on every commit.
   - Existing PWA reference unit tests verified via `node:test`.
2. **Application Integration & Instrumentation Testing:**
   - AndroidX Espresso / UI Automator tests verifying TalkBack accessibility labels, Light/Dark contrast, screen rotation, and real intent launches on Android API 33–35.
3. **Boot & SystemUI Testing (Cuttlefish -> Physical Device):**
   - Verify clean boot to Lock Screen / Setup Wizard with zero crash loops (`adb logcat *:E`), active RRO overlays (`cmd overlay list`), and zero `privapp` permission violations.
4. **Hardware Validation Checklist (Physical Device Only):**
   - Telephony/Emergency calls, Mobile Data, Wi-Fi, Bluetooth audio, GPS, Camera (photo + video), Fingerprint/PIN unlock, Sensors, NFC, USB-C/ADB, Charging.
5. **Performance & Battery Validation:**
   - Cold-start frame timing (`adb shell am start -W`), jank frames (`dumpsys gfxinfo`), idle drain (`dumpsys batterystats`), and background wake-lock audit.
6. **Security Review Gate:**
   - SELinux verified `Enforcing` (`getenforce`).
   - Zero `test-keys` in public release builds; private release signing keys kept offline outside Git.
   - Audit all requested `AndroidManifest.xml` permissions and `privapp-permissions-*.xml` allowlists for least privilege.
   - Verify monthly Android Security Patch Level (`ro.build.version.security_patch`) matches upstream AOSP bulletin.
7. **OTA & Rollback Recovery Testing:**
   - Test full and incremental OTA packages (`ota_from_target_files`) on inactive slot via `update_engine`, verify reboot into new slot, and test deliberate rollback to previous slot + factory image recovery procedure.

---

## Phase 8 — Release Engineering Standards

### 1. Version Naming & Build Identification
- **Semantic OS Version:** `NOVA OS <Major>.<Minor>.<Patch>-<Channel>`
  - Channels: `alpha` (internal/Cuttlefish), `beta` (public opt-in testing on verified reference hardware), `stable` (passed all Phase 7 gates).
- **Build ID Convention:** `NOVA-<AOSP_VERSION>-<YYYYMMDD>-<DEVICE>-<CHANNEL>` (e.g., `NOVA-15-20261205-cuttlefish-alpha`).
- **PWA Prototype Tagging:** Always suffixed `-pwa` (e.g., `1.0.0-pwa`) so web prototypes are never confused with native AOSP system builds.

### 2. Release Artifacts & Documentation Checklist
Every public release must publish:
- Release Notes & updated `CHANGELOG.md`
- SHA-256 checksums for every downloadable APK / OTA zip / factory image
- Source attribution & `NOTICE` / open-source license compliance bundle (Apache-2.0 for AOSP/NOVA apps, GPLv2 kernel source link matching exact binary commit)
- Supported device table (explicit exact model numbers & codenames — never vague device families)
- Verified step-by-step installation guide AND verified rollback/stock-recovery guide written specifically for the tested device.

### 3. Security Update Policy
- Track monthly AOSP Security Bulletins once AOSP builds begin.
- Provide a public `SECURITY.md` vulnerability disclosure path before shipping any beta or stable device build.
- Clearly state end-of-life (EOL) dates if upstream AOSP or vendor kernel support ceases for a device.

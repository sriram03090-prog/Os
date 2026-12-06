# NOVA OS

**NOVA OS** is an open-source mobile operating system initiative progressing in transparent, verifiable engineering phases toward a genuine **AOSP-based Android operating system** featuring an original, One UI-inspired bottom-reach interface.

> **Honest Project Scope:** Today, this repository contains (1) the preserved, working **NOVA OS 1.0 Progressive Web App (PWA) interactive prototype** for UX validation (`src/`, `public/`), (2) complete **AOSP architecture, design system, build environment, device support, QA/security, and release engineering specifications** (`docs/`), and (3) **five native Android Kotlin/Gradle modules** (`:nova-design-tokens`, `:nova-launcher`, `:nova-settings`, `:nova-calculator`, `:nova-files`) under `android/`. NOVA OS is **not yet a flashable Android ROM** and its Phase 3 Android apps are standard user-installable apps—not privileged OS replacements—until Phase 4 AOSP system-image builds are compiled and verified on supported hardware.

---

## Repository Structure

```text
.
├── PROJECT-STATUS.md                   # Repository audit, blockers, checklist & roadmap
├── CHANGELOG.md                        # Versioned engineering history
├── .github/workflows/android-ci.yml    # Free GitHub Actions CI for all 5 native Android modules
├── docs/
│   ├── design/
│   │   └── NOVA-DESIGN-SYSTEM.md       # Phase 2: Complete design system + 10 OS surface specs
│   ├── architecture/
│   │   └── ARCHITECTURE-AND-AOSP-INTEGRATION.md  # Phase 4: Official AOSP integration plan
│   ├── build/
│   │   └── BUILD-ENVIRONMENT-AND-CLOUD-WORKFLOW.md # Phase 5: Phone-only + cloud + Linux build guide
│   └── devices/
│       └── DEVICE-SUPPORT-AND-QUALITY-RELEASE.md   # Phases 6–8: Device matrix, QA, security & release
├── android/                            # Phase 3: Native Android Kotlin/Gradle workspace
│   ├── README.md                       # Smartphone-friendly CI & local build instructions
│   ├── settings.gradle.kts
│   ├── build.gradle.kts
│   ├── gradle.properties
│   ├── nova-design-tokens/             # Shared NOVA Light/Dark themes, colors, dimens, styles & Kotlin tokens
│   ├── nova-launcher/                  # Standard Android HOME launcher (dock, search, themes, icon shapes)
│   ├── nova-settings/                  # Standard companion Settings hub (theme, StatFs storage, system shortcuts)
│   ├── nova-calculator/                # Exact BigDecimal calculator with history & NOVA keypad
│   └── nova-files/                     # Storage Access Framework (SAF) file browser (zero broad storage perms)
├── src/                                # Preserved NOVA OS 1.0 Interactive PWA Prototype
├── public/                             # PWA manifest icons (SVG + PNG 180/192/512/maskable)
├── index.html
├── vite.config.ts
└── package.json
```

---

## Quick Start

### 1. Native Android Kotlin Modules (`android/`)
**Smartphone-only workflow (no computer required):**
1. Push changes to your public GitHub repository using the GitHub mobile app or mobile web editor.
2. Open the **Actions** tab and run **Android Native CI** (`.github/workflows/android-ci.yml`).
3. Review the unit test, Android Lint, and build results, then download the `nova-android-debug-apks` artifact to install and test all 4 debug APKs directly on your Android phone.

> **Important Hardware Limit:** Smartphones and standard free GitHub Actions runners can compile and test Phase 3 native Android Kotlin modules, but they **cannot** download or compile a full AOSP operating system image (which requires an x86_64 Linux machine with 400 GB+ SSD and 32 GB+ RAM).

**Local / Linux CLI build (JDK 17 + Android SDK Platform 35 + Gradle 8.10.2+):**

```bash
cd android
gradle testDebugUnitTest lintDebug assembleDebug
```

See [`android/README.md`](android/README.md) for per-module commands and APK paths.

### 2. Preserved NOVA OS 1.0 Interactive PWA Prototype (`src/`)
Requires Node.js 20+:

```bash
npm install
npm run dev
npm run build
npx --yes tsx --test src/utils/calculatorEngine.test.ts src/utils/osLogic.test.ts
```

---

## Core Engineering Principles

1. **Free & Open-Source First:** Built on AOSP, Kotlin, AndroidX, Material Components, and open tooling.
2. **Original Interface Only:** Ergonomic bottom-reach design inspired by modern one-handed mobile principles; zero proprietary Samsung assets or closed-source code.
3. **Decoupled from Upstream AOSP:** Keep NOVA applications, themes, and Runtime Resource Overlays (RROs) cleanly separated from upstream AOSP repositories for sustainable security-patch merges.
4. **Honest Engineering:** Never fabricate test or CI results, never misrepresent ordinary apps as privileged OS components, never request broad storage permissions when SAF suffices, and never ship untested experimental builds as stable releases.

---

## License & Attribution

- Original NOVA OS code and documentation are intended for open-source distribution (Apache-2.0 compatible with AOSP).
- Android and AOSP are trademarks/projects of Google LLC, licensed primarily under Apache License 2.0 and GPLv2 (Linux kernel). See `docs/devices/DEVICE-SUPPORT-AND-QUALITY-RELEASE.md` for full licensing and NOTICE compliance procedures.

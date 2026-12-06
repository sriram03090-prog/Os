# NOVA Design System Specification (v1.0)

**Visual Philosophy:** Original, One UI-inspired bottom-reach ergonomics paired with Swiss/Scandinavian industrial restraint.  
**Originality Guarantee:** All color tokens, shapes, typography pairings, motion curves, layouts, and iconography rules are original to NOVA OS. No proprietary Samsung assets, One UI icons, fonts, or copyrighted visual resources are copied or redistributed.

---

## 1. Ergonomic Foundation: Viewing Zone vs. Interaction Zone

Modern smartphones are tall (6.1"–6.9"). NOVA OS divides scrollable system screens into two deliberate vertical zones:

1. **Upper Viewing Zone (Top 32%–38% on phone portrait):** Large, calm title headers, clock readouts, status summaries, and glanceable context. Collapses smoothly into a compact `56dp` toolbar as the user scrolls up.
2. **Lower Interaction Zone (Bottom 62%–68%):** Primary buttons, search inputs, list rows, dialogs, bottom sheets, tabs, and confirmation bars anchored comfortably within natural single-hand thumb reach.

---

## 2. Color System (Light & Dark Themes)

NOVA follows a disciplined **60-30-10** distribution: 60% neutral canvas, 30% elevated structural cards, 10% purposeful accent.

### Semantic Surface & Ink Tokens

| Token | Light Mode Hex | Dark Mode Hex | Role |
| :--- | :--- | :--- | :--- |
| `nova_canvas` | `#F4F6F9` | `#0B0F17` | Primary screen backdrop |
| `nova_surface` | `#FFFFFF` | `#141A26` | Grouped cards, sheets, dialogs |
| `nova_surface_elevated` | `#EEF2F7` | `#1C2434` | Input fields, recessed controls, tonal buttons |
| `nova_outline` | `#DCE3EE` | `#263145` | 1dp subtle structural dividers |
| `nova_ink_primary` | `#0F172A` | `#F1F5F9` | Headings, primary body text |
| `nova_ink_secondary` | `#475569` | `#94A3B8` | Subtitles, metadata, helper copy |
| `nova_ink_disabled` | `#94A3B8` | `#475569` | Disabled labels/icons |

### Original NOVA Accent Palettes (Material You / Static Fallback)
- **NOVA Cobalt (Default):** Primary `#2563EB`, On-Primary `#FFFFFF`, Container `#DBEAFE` (Light) / `#1E3A8A` (Dark)
- **NOVA Emerald:** Primary `#059669`, On-Primary `#FFFFFF`, Container `#D1FAE5` / `#064E3B`
- **NOVA Ochre:** Primary `#D97706`, On-Primary `#FFFFFF`, Container `#FEF3C7` / `#78350F`
- **NOVA Crimson:** Primary `#E11D48`, On-Primary `#FFFFFF`, Container `#FFE4E6` / `#881337`
- **NOVA Indigo:** Primary `#4F46E5`, On-Primary `#FFFFFF`, Container `#E0E7FF` / `#312E81`
- **Semantic Status (always paired with text/icon, never hue-only):** Success `#10B981`, Warning `#F59E0B`, Error `#EF4444`

> When running on Android 12+ (API 31+), NOVA supports optional Material You dynamic wallpaper extraction (`DynamicColors`) alongside static NOVA palettes.

---

## 3. Typography

Free, open-source font families (OFL-licensed) bundled or configured via Android downloadable/system font XML:

- **Display & Headings:** `Plus Jakarta Sans` (Weights `500 Medium`, `600 SemiBold`, `700 Bold`)
- **Body & UI Controls:** `DM Sans` (Weights `400 Regular`, `500 Medium`, `600 SemiBold`)
- **Clocks, Timers, Calculator, Technical Metadata:** `JetBrains Mono` with `fontFeatureSettings = "tnum"` (tabular numerals)

| Style | Font | Size (`sp`) | Line Height (`sp`) | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `DisplayLarge` | Plus Jakarta Sans | `48sp` | `54sp` | `-0.03em` | Lock screen clock, expandable header hero |
| `HeadlineLarge` | Plus Jakarta Sans | `28sp` | `34sp` | `-0.02em` | Expanded top viewing-zone title |
| `TitleMedium` | Plus Jakarta Sans | `18sp` | `24sp` | `-0.01em` | Collapsed toolbar title, sheet titles |
| `BodyLarge` | DM Sans | `16sp` | `24sp` | `0em` | List item primary labels, notes body |
| `BodyMedium` | DM Sans | `14sp` | `20sp` | `0em` | Descriptions, card body copy |
| `LabelMedium` | DM Sans | `12sp` | `16sp` | `+0.01em` | Captions, dock labels, timestamps |

All sizes use Android `sp` units to scale cleanly with user accessibility font-size settings up to 200%.

---

## 4. Iconography

- **System Icons:** 24dp canvas (`2dp` stroke weight, rounded caps/joins, 2dp optical inset). Use Material Symbols Rounded (Apache-2.0) or original custom vector drawables (`VectorDrawable` XML).
- **Adaptive Launcher Icons:** Full Android Adaptive Icon compliance (`108dp × 108dp` canvas with `72dp` masked viewport and `66dp` centered safe zone).
- **Default Shape:** Original NOVA Superellipse / Squircle (`26%` corner radius). User-selectable in NOVA Launcher / Settings: `Squircle`, `Circle`, `Rounded Square`.

---

## 5. Component Library, Buttons & Cards

- **Grouped Surface Cards:** `24dp` outer corner radius (`nova_surface`), `16dp` internal padding, `0dp` drop shadow in Dark Mode (1dp `nova_outline` border), soft subtle elevation (`1dp–2dp`) in Light Mode. Never nest bordered cards inside cards; separate list items with `1dp` inset hairlines (`16dp` horizontal inset).
- **Buttons:**
  - *Primary Filled:* `48dp` minimum height, `16dp` radius, `20dp` horizontal padding, `nova_accent` fill, crisp `0.97` scale press feedback.
  - *Tonal Secondary:* `nova_surface_elevated` background with `nova_ink_primary` text.
  - *Text / Quiet Action:* Minimum `48dp × 48dp` touch target even for compact text links.
- **Switches & Sliders:** `52dp × 30dp` tactile pill switch with high-contrast thumb; `28dp` tall rounded-track brightness/volume sliders for effortless thumb dragging.
- **Dialogs & Confirmation Sheets:** Anchored to the **bottom** of the screen on phones (`28dp` top radius, `16dp` horizontal margin from screen edge) rather than centered high on the screen; centered max-width `420dp` dialog on tablets.

---

## 6. Navigation System & Animations

- **Primary Navigation:** Full Android edge-to-edge gesture navigation (`WindowCompat.setDecorFitsSystemWindows(window, false)`) with `WindowInsetsCompat` padding for status bars, display cutouts, and gesture pill. Optional 3-button navigation bar supported for accessibility.
- **In-App Navigation:** Bottom Navigation Bar (`64dp` + bottom inset, 3–5 destinations) on compact screens; Navigation Rail (`80dp` left rail) on foldables/tablets (`sw600dp+`).
- **Motion Curves:**
  - *Standard Emphasized Decelerate:* `PathInterpolator(0.16f, 1.0f, 0.3f, 1.0f)`
  - *Routine Control Feedback:* `120ms–180ms`
  - *App Launch / Sheet Transition:* `240ms–300ms`
  - *Reduced Motion:* Respects Android's `Settings.Global.ANIMATOR_DURATION_SCALE` and user Reduce Motion preference.

---

## 7. Accessibility & Responsive Layouts

- **WCAG AA Contrast:** Minimum `4.5:1` for normal text, `3:1` for large text and UI controls in both Light and Dark themes.
- **Touch Targets:** Minimum `48dp × 48dp` interactive hitboxes across all buttons, icon actions, switches, and list rows.
- **Screen Readers (TalkBack):** Explicit `contentDescription` on all icon-only controls, semantic headings (`accessibilityHeading = true`), and proper state announcements (`Switch`, `Tab`).
- **Responsive Breakpoints (WindowSizeClass):**
  - *Compact (`< 600dp` — Phones):* Single-pane views with collapsible viewing-zone headers and bottom sheets.
  - *Medium (`600dp–839dp` — Foldables / Small Tablets):* Navigation rail + 2-column widget/grid layouts.
  - *Expanded (`≥ 840dp` — Tablets / Desktop Mode):* Persistent master-detail split panes (Settings, Notes, Files, Calendar) and centered floating Quick Settings / Notification panels.

---

## 8. Original Specifications for the 10 Core NOVA System Interfaces

### 1. Home Screen (`NOVA Launcher`)
- **Structure:** Clean full-bleed wallpaper with subtle top/bottom scrim protection, multi-page swipeable workspace (4×5 default phone grid; 6×5 tablet grid), adaptive widgets (`24dp` corner radius frosted surfaces), interactive app folders opening in the lower thumb zone, and a persistent 4–5 slot bottom Dock.
- **App Drawer:** Smooth vertical swipe-up reveals a bottom-anchored search bar, optional category filter tabs, and alphabetical app grid.
- **Customization:** Long-press empty space shrinks pages into a carousel with bottom actions: `Wallpapers`, `Widgets`, `Grid & Icons`, `Home Settings`.

### 2. Lock Screen
- **Layout:** Large tabular digital clock and date centered in the upper third; clean stacked notification cards in the middle; bottom-left and bottom-right customizable quick shortcuts (e.g., Camera, Flashlight) with drag-to-launch.
- **Authentication:** Biometric prompt (`BiometricPrompt`) + bottom-anchored numeric PIN / pattern keypad with tactile feedback and clear error state.

### 3. Notification Shade
- **Layout:** Pull-down from anywhere on Home Screen or status bar. Displays date/time header in viewing zone, grouped app notification cards (`24dp` radius) in the interaction zone, individual expand/reply/dismiss actions, and bottom-right reachable `Clear all` + `Notification settings` controls.

### 4. Quick Settings
- **Layout:** Second swipe down (or right-side quick pull option) expands Quick Settings into the lower two-thirds of the display for one-handed reach:
  - Top row: Two wide pill tiles (`Wi-Fi`, `Bluetooth`) with sub-sheet chevrons.
  - Grid: 3×2 or 4×2 circular/squircle quick toggles (`Dark Mode`, `Airplane Mode`, `Flashlight`, `Auto-Rotate`, `Do Not Disturb`, `Location`).
  - Lower block: Wide `28dp` pill **Brightness Slider** with Auto-Brightness toggle + compact Media Output / Device Controls strip.

### 5. Recent Apps (Overview)
- **Layout:** Horizontal paging card stack showing live task snapshots with app icon & title anchored cleanly above each card.
- **Thumb Actions:** Bottom-anchored `Clear all` button and split-screen / app-info quick menu triggered by tapping the task icon.

### 6. Settings (`NOVA Settings`)
- **Layout:** Collapsible viewing-zone header (`Settings`) transitioning into a sticky search bar; cleanly grouped surface cards (`24dp` radius) organized by frequency: Connections, Sound & Vibration, Notifications, Display & Theme, Wallpaper & Style, Lock Screen & Security, Apps, Storage, Battery, System & Updates, About Device.
- **Tablet Mode:** Persistent left category rail (`320dp`) + right detail pane.

### 7. Volume Panel
- **Layout:** Vertical rounded capsule anchored along the side near the physical volume rocker (`Media` slider primary), with an expand chevron that unfolds a clean grouped card (`Media`, `Ring`, `Notifications`, `Alarms`) and live mute/vibrate toggle.

### 8. Power Menu
- **Layout:** Triggered by power button / quick settings power icon. Displays a dimmed blurred backdrop with 3 clear, large high-contrast circular actions centered in thumb reach (`Power Off`, `Restart`, `Emergency`) plus `Lockdown` when enabled. Destructive actions require a second confirmation tap.

### 9. Setup Wizard (`NOVA Setup Wizard`)
- **Flow:** Minimal, distraction-free onboarding with bottom-anchored primary navigation (`Back` / `Next`):
  1. Welcome + Language & Accessibility shortcut (TalkBack, Font Size)
  2. Network Setup (with prominent offline Skip option)
  3. Theme & Ergonomics Preview (Light/Dark + Gesture vs. 3-Button Navigation)
  4. Device Security (PIN/Biometric setup or Skip)
  5. Ready Summary -> Launches NOVA Launcher.

### 10. Wallpaper Manager (`NOVA Wallpaper Manager`)
- **Layout:** Live split preview of both Lock Screen and Home Screen side-by-side; curated original NOVA wallpaper collections (Photography, Minimal Gradients, Dark Basalt) plus local gallery picker (`PhotoPicker`), live Light/Dark dim-wallpaper toggle, and direct `Set Lock Screen / Home Screen / Both` action sheet.

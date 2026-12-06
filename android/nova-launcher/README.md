# NOVA Launcher (`:nova-launcher`)

Standard Android Home launcher application (`applicationId = "org.novaos.launcher"`) built with Kotlin, Material 3, ViewBinding, and `:nova-design-tokens`.

## Features

- **Installed App Discovery**: Enumerates `ACTION_MAIN` / `CATEGORY_LAUNCHER` activities using `PackageManager` and refreshes automatically when packages are added, removed, or changed.
- **Persistent Favorites Dock**: Long-press any app tile to pin or unpin up to 4 favorites stored locally in `SharedPreferences`. Uninstalled apps are pruned automatically when resolving the dock.
- **Instant Search**: Thumb-reachable bottom search field filters apps by label or package name with clear empty and retry error states.
- **Theme & Icon Shape Personalization**: Switch between `System`, `Light`, and `Dark` themes (`NovaThemeMode`) and `Squircle`, `Circle`, or `Rounded square` icon frames (`NovaIconShape`), persisted locally.
- **Responsive Layout & Accessibility**: Adapts between 4-column compact phone layout and 6-column landscape/tablet layout, with edge-to-edge system bar insets and descriptive TalkBack labels.
- **Settings Integration**: Launches NOVA Settings (`org.novaos.settings`) if installed, otherwise opens standard Android Settings (`Settings.ACTION_SETTINGS`).

## Scope & Privilege Transparency

NOVA Launcher is a **standard user-installable Android app**. It does **not** replace Android's privileged SystemUI, Quick Settings, Lock Screen, Notification Shade, or Recents overview. `QUERY_ALL_PACKAGES` is declared solely so the launcher can list installed launchable apps on Android 11+.

## Build & Test

```bash
cd android
gradle :nova-launcher:testDebugUnitTest :nova-launcher:lintDebug :nova-launcher:assembleDebug
```

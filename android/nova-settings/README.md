# NOVA Settings (`:nova-settings`)

Standard Android companion settings application (`applicationId = "org.novaos.settings"`) built with Kotlin, Material 3, ViewBinding, and `:nova-design-tokens`.

## Features

- **Appearance & Display**: Local NOVA theme selector (`System`, `Light`, `Dark`) persisted in `SharedPreferences`, plus direct shortcuts to Android Display Settings and the system Wallpaper chooser.
- **Network & Sound Shortcuts**: Launches standard public `android.provider.Settings` screens for Wi-Fi, Bluetooth, Airplane Mode, and Sound & Vibration with graceful fallback handling if an OEM omits a screen.
- **Live Device Storage Summary**: Reads internal storage capacity using `android.os.StatFs` and links directly to Android's Storage Settings screen.
- **About NOVA OS**: Displays the NOVA Companion Suite version, Android release/API level, and device manufacturer/model alongside an Android About Phone shortcut.

## Scope & Privilege Transparency

NOVA Settings is a **standard user-installable companion app** that requests **zero privileged system permissions**. Protected Android settings (such as toggling Wi-Fi/Bluetooth/Airplane mode or writing system-wide secure settings) are delegated to Android's official Settings screens via standard public intents. Full replacement of AOSP's privileged `Settings` app (`WRITE_SECURE_SETTINGS`) is planned for Phase 4 AOSP system-image integration.

## Build & Test

```bash
cd android
gradle :nova-settings:testDebugUnitTest :nova-settings:lintDebug :nova-settings:assembleDebug
```

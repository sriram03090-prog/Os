# NOVA Calculator (`:nova-calculator`)

Native Android calculator application (`applicationId = "org.novaos.calculator"`) built with Kotlin, `BigDecimal` arithmetic, Material 3, ViewBinding, and `:nova-design-tokens`.

## Features

- **Exact Decimal Arithmetic**: Uses `java.math.BigDecimal` (`MathContext.DECIMAL64`) for `+`, `−`, `×`, `÷`, decimal input, percent (`%`), sign toggle (`±`), backspace (`⌫`), and clear (`C`), avoiding floating-point precision drift (`0.1 + 0.2 = 0.3`).
- **Safe Error Handling**: Division by zero surfaces a clear message and resets cleanly on the next digit or clear press.
- **Persistent Calculation History**: Stores the latest 25 completed calculations locally in `SharedPreferences` and lets users tap any history entry to reuse its result or clear history.
- **NOVA Design & Accessibility**: Inherits `Theme.Nova.DayNight`, uses tabular monospace digits (`TextAppearance.Nova.MonoNumeric`), 64dp thumb-reachable keys, and TalkBack `contentDescription` labels on every operator and utility key.

## Build & Test

```bash
cd android
gradle :nova-calculator:testDebugUnitTest :nova-calculator:lintDebug :nova-calculator:assembleDebug
```

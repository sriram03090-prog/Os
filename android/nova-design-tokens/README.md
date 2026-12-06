# NOVA Design Tokens (`:nova-design-tokens`)

Shared Android library module (`com.android.library`, namespace `org.novaos.design`) implementing the official NOVA OS Design System for native Kotlin/XML applications.

## Included Tokens & Resources

- **Themes (`values/themes.xml`)**:
  - `Theme.Nova.DayNight` (recommended default; follows `AppCompatDelegate` night mode)
  - `Theme.Nova.Light` and `Theme.Nova.Dark`
- **Color Palette (`values/colors.xml`, `values-night/colors.xml`)**:
  - Light & Dark surface hierarchy: `nova_canvas`, `nova_surface`, `nova_surface_elevated`, `nova_outline`
  - High-contrast ink tokens: `nova_ink_primary`, `nova_ink_secondary`, `nova_ink_disabled`
  - NOVA Cobalt primary accent (`nova_accent`, `nova_on_accent`, `nova_accent_container`, `nova_on_accent_container`) plus Emerald, Ochre, Crimson, and Indigo accents
  - Semantic status tokens (`nova_status_success`, `nova_status_warning`, `nova_status_error`)
- **Typography & Widget Styles (`values/styles.xml`)**:
  - `TextAppearance.Nova.DisplayLarge`, `HeadlineLarge`, `TitleMedium`, `BodyLarge`, `BodyMedium`, `LabelMedium`, `MonoNumeric`
  - `Widget.Nova.Button.Primary`, `Widget.Nova.Button.Tonal`
- **Spacing, Radius, Elevation & Touch Targets (`values/dimens.xml`)**:
  - `nova_space_xs` (`4dp`) through `nova_space_xxl` (`32dp`)
  - `nova_radius_sm` (`12dp`) through `nova_radius_sheet` (`28dp`) and `nova_radius_pill`
  - `nova_elevation_none`, `nova_elevation_card`, `nova_elevation_sheet`
  - `nova_touch_min` (`48dp`), `nova_icon_launcher` (`52dp`)
- **Motion & Grid Integers (`values/integers.xml`)**:
  - `nova_motion_fast` (`140ms`), `nova_motion_medium` (`220ms`), `nova_motion_emphasized` (`280ms`)
  - `nova_grid_columns_compact` (`4`), `nova_grid_columns_expanded` (`6`)
- **Reusable Drawables (`drawable/`)**:
  - `bg_nova_card.xml`, `bg_nova_surface_elevated.xml`
- **Kotlin Helpers (`org.novaos.design.NovaDesignTokens.kt`)**:
  - `NovaThemeMode`, `NovaIconShape`, `NovaMotionTokens`, `NovaThemeController`

## Integration

Add the module dependency in an Android app's `build.gradle.kts`:

```kotlin
dependencies {
    implementation(project(":nova-design-tokens"))
}
```

Then inherit from `Theme.Nova.DayNight` in your app's `res/values/themes.xml`:

```xml
<style name="Theme.MyNovaApp" parent="Theme.Nova.DayNight" />
```

Because `android.nonTransitiveRClass=true` is enabled, XML layouts can directly reference `@color/nova_canvas`, `@dimen/nova_space_lg`, `@drawable/bg_nova_card`, etc., while Kotlin code referencing library resources directly should import `org.novaos.design.R`.

## Testing

```bash
cd android
gradle :nova-design-tokens:testDebugUnitTest :nova-design-tokens:lintDebug
```

# Design System

Tarteel uses a warm, serene Islamic palette paired with clean Arabic typography (`Tajawal` for UI and `UthmanicHafs` for Quranic script).

All tokens are centralized under `src/constants/`.

## Color Palette (`src/constants/colors.ts`)

| Token | Hex | Usage |
| --- | --- | --- |
| `primary` | `#047464` | Primary brand teal, active states, primary buttons |
| `background` | `#F7F6EF` | Warm parchment screen background |
| `gold` | `#D9BF8C` | Accent highlights, ornaments, Quran markers |
| `text` | `#1F2933` | Primary body & heading text |
| `textSecondary` | `#52615D` | Muted labels, metadata, subtitles |
| `stroke` | `#E3E8E3` | Card borders and dividers |
| `cardInner` | `#F5F4ED` | Nested card surfaces |
| `morning` | `#F8DCA7` | Morning Azkar accent |
| `evening` | `#9AF3DF` | Evening Azkar accent |
| `infoBackground` / `infoBorder` | `#E5F1ED` / `#168675` | Informational banners |
| `errorBackground` / `errorBorder` / `errorText` | `#FDF2F2` / `#F8D7DA` / `#9B2C2C` | Validation & error states |
| `warningBackground` / `warningText` | `#FBDFAA` / `#6D592F` | Warning banners |

## Typography (`src/constants/typography.ts`)

- **UI Font Family**: `Tajawal-Regular`, `Tajawal-Medium`, `Tajawal-Bold` (`src/assets/fonts/Tajawal-*.ttf`)
- **Quran Script**: `Uthmanic` (`src/assets/fonts/UthmanicHafs.ttf`)
- **Scale**: `xs (12)`, `sm (14)`, `md (16)`, `lg (18)`, `xl (20)`, `xxl (24)`, `display (32)`

## Shared UI Primitives (`src/components/ui/`)

Always prefer reusing shared UI primitives over raw React Native components when building screens:

- **Layout & Navigation**: `AppBar`, `AppBottomNav`, `AppCard`, `LibrarySectionCard`
- **Inputs & Forms**: `AppInput`, `AppTextArea`, `AppOtpInput`, `AppDropdown`, `FormField`
- **Actions & Tabs**: `AppButton`, `AppChipTabs`, `AppFilterTabs`, `AppQuickActions`, `AppCardMenu`
- **Overlays**: `AppModal`, `AppBottomSheet`, `InfoNote`
- **Domain Widgets**: `AppAzkarCard`, `AppTasbeehCounter`

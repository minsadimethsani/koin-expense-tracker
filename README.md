# Koin — Receipt Scan & Expense Review Flow

A focused, cross-platform Expo React Native (iOS & Android) implementation of Koin's Receipt Scan & Expense Review flow.

## Features

- **Expenses & Upload Screen**:
  - Header with Koin branding and `+ Scan Bill` action pill.
  - Dashed-border upload card with **Camera** and **Gallery** triggers (`expo-image-picker`), plus one-tap **Sample Receipt Presets** for instant testing on simulators/emulators.
  - Animated **Scanning Overlay** during receipt extraction.
  - **Recent Activity** feed with pastel category icon badges, timestamps, and tabular dollar amounts (`tabular-nums`).
- **Interactive Review Receipt Screen**:
  - Top bar with back navigation and tappable receipt thumbnail preview (opens full-screen lightbox).
  - Editable **Merchant Name**, interactive **Date** picker modal, and **Category** selector modal.
  - Editable **Extracted Items** list: edit item names, edit `$` prices, delete items, or `+ Add Item`.
  - Real-time **Total Amount** recalculation using integer-cent arithmetic (avoiding floating-point bugs).
  - Input validation (empty merchant name, empty item names, invalid/negative prices, `$0.00` total) with clear inline error feedback.
  - Smooth `KeyboardAvoidingView` handling across iOS and Android.
- **Live Vision API + Automatic Fallback**:
  - Supports Gemini (`EXPO_PUBLIC_GEMINI_API_KEY`) or OpenAI (`EXPO_PUBLIC_OPENAI_API_KEY`) multimodal extraction, automatically falling back to realistic simulated presets when no API key is configured.

## Setup & Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Optional — Configure Live Receipt Extraction**:
   ```bash
   cp .env.example .env
   ```
   Add `EXPO_PUBLIC_GEMINI_API_KEY` or `EXPO_PUBLIC_OPENAI_API_KEY` if you want live OCR extraction. Without a key, simulated extraction works out of the box.

3. **Start Expo**:
   ```bash
   npx expo start
   ```
   - Press `i` to open in iOS Simulator
   - Press `a` to open in Android Emulator
   - Or scan the QR code in **Expo Go** on iOS / Android

4. **Typecheck**:
   ```bash
   npx tsc --noEmit
   ```

## Architectural Choices

- **Integer-Cent Currency Math (`src/utils/currency.ts`)**: All prices and totals are stored and summed as integer cents (`priceCents`), eliminating IEEE-754 floating-point drift (e.g., `14.00 + 6.50 + 8.00`).
- **React Navigation Stack + Bottom Tabs (`src/navigation/RootNavigator.tsx`)**: Bottom tab bar (`Home`, `Expenses`, `Insights`, `Profile`) wrapped inside a native stack navigator so `ReviewReceipt` slides in cleanly above the tab bar.
- **Resilient Extraction Service (`src/services/receiptExtractor.ts`)**: Decouples UI from extraction provider, supporting Gemini 2.0 Flash, OpenAI GPT-4o-mini, or deterministic simulated presets.
- **Cross-Platform Modals**: Custom bottom-sheet modals for Category and Date selection ensure consistent UX on both iOS and Android.

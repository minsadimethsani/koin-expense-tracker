# Koin — Receipt Scan & Expense Review Flow

A cross-platform **Expo / React Native** (iOS & Android) implementation of Koin's Receipt Scan & Expense Review flow, built with TypeScript, React Navigation, Reanimated, and `expo-image-picker`.

---

## Features Implemented

- **Expenses & Upload Screen (`src/screens/ExpensesScreen.tsx`)**
  - Koin header with `+ Scan Bill` action pill.
  - Dashed-border upload card with **Camera** and **Gallery** triggers (`expo-image-picker`).
  - **Sample Receipt Presets** modal (`Cafe Kumbuk`, `Keells Super`, and a `Non-Receipt Photo` rejection test) for immediate testing on simulators/emulators without an API key.
  - Clean empty state when no expenses have been saved yet, plus an animated confirmation toast when a new expense is saved.
- **Scanning, Validation & Error Handling (`src/components/ScanningOverlay.tsx`, `src/services/receiptExtractor.ts`)**
  - Animated scanning beam and step indicators while processing a receipt.
  - Strict validation that rejects non-receipt images (selfies, memes, random photos) and checks for all required fields (**Merchant Name**, **Date**, **Category**, **Line Items (name + price)**, **Total Amount**).
  - User-friendly, non-technical error messages with a top-right `X` close button, **Try Another Photo**, and **Use Sample Receipt** actions.
- **Interactive Review Receipt Screen (`src/screens/ReviewReceiptScreen.tsx`)**
  - Top bar with back navigation and a tappable receipt thumbnail that opens a full-screen preview modal.
  - Editable **Merchant Name**, interactive **Date** picker modal, and **Category** picker modal.
  - Editable **Extracted Items** list: update item names and `$` prices, delete items, or `+ Add Item`.
  - Real-time **Total Amount** recalculation using integer-cent arithmetic (`tabular-nums`).
  - Form validation on **Confirm & Save Expense** preventing empty merchant names, missing dates/categories, incomplete line items, or `$0.00` totals.
  - Cross-platform `KeyboardAvoidingView` and `SafeAreaView` handling for iOS and Android.
- **Tab Navigation (`src/navigation/RootNavigator.tsx`)**
  - Bottom tabs (**Home**, **Expenses**, **Insights**, **Profile**) wrapped in a Native Stack Navigator so **Review Receipt** slides in cleanly above the tab bar.

---

## Setup Instructions

### 1. Prerequisites
- Node.js (LTS recommended)
- Expo Go app on iOS/Android, **or** Xcode (iOS Simulator) / Android Studio (Android Emulator)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables (`.env`)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Then optionally add **one** multimodal vision API key in `.env`:
```env
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
# or
EXPO_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
```
> **Note:** No API key is required to review the app. Without a key, real Camera/Gallery uploads safely report that automatic scanning isn't set up yet (`offline-blocked` mode) and offer one-tap **Sample Receipt** presets so you can test both valid extraction and non-receipt rejection offline.

### 4. Run the App
```bash
npx expo start
```
- Press **`i`** to launch iOS Simulator
- Press **`a`** to launch Android Emulator
- Or scan the QR code with **Expo Go** on a physical iOS/Android device

### 5. Build a Preview APK / Simulator Build (EAS)
`eas.json` is pre-configured with `development`, `preview` (Android APK), and `production` profiles:
```bash
npx eas-cli@latest build --profile preview --platform android
```

### 6. Typecheck & Lint
```bash
npx tsc --noEmit
npx eslint .
```

---

## Architectural Choices

1. **Integer-Cent Currency Math (`src/utils/currency.ts`)**
   - All line-item prices and totals are stored and summed as integer cents (`priceCents`) rather than IEEE-754 floats, eliminating rounding bugs (e.g., `14.00 + 6.50 + 8.00`) during real-time editing.

2. **Hybrid 3-Mode Extraction Pipeline (`src/services/receiptExtractor.ts`)**
   - Single `extractReceipt(imageUri, options)` entry point returning a structured `ExtractionResult` (`mode: 'live-api' | 'sample-preset' | 'offline-blocked'`).
   - **Live API Mode**: Encodes the image to base64 and requests strict JSON (`isReceipt`, `confidence`, `merchantName`, `date`, `category`, `items`) from Gemini 2.0 Flash or OpenAI GPT-4o-mini.
   - **Strict Validation**: Rejects non-receipts (`isReceipt === false` or `confidence < 0.5`) and missing required fields instead of silently falling back to dummy data.
   - **Sample Preset Mode**: Explicit presets (`cafe-kumbuk`, `groceries`, `invalid-photo`) for deterministic testing without API keys.

3. **React Navigation Stack + Bottom Tabs (`src/navigation/RootNavigator.tsx`)**
   - Uses `@react-navigation/bottom-tabs` nested inside `@react-navigation/native-stack` so the bottom tab bar is visible on the 4 main tabs while `ReviewReceipt` opens as a focused full-screen flow.

4. **Cross-Platform Modals (`src/components/`)**
   - Custom bottom-sheet modals (`CategoryPickerModal`, `DatePickerModal`, `SampleReceiptModal`) ensure identical behavior and styling on both iOS and Android without platform-specific native picker quirks.

5. **Context State (`src/context/ExpenseContext.tsx`)**
   - Lightweight React Context + hooks keep expense state reactive across **Home**, **Expenses**, and **Insights**, starting empty (`[]`) with clean empty states rather than hardcoded dummy transactions.

---

## How AI Tools Were Used During the Build

### Workflows That Worked Well
- **Design-to-Code Scaffolding**: Using the Figma reference PNGs (`Koin_Expenses.png` and `Koin_Review_receipt.png`) alongside the brief to establish exact color tokens (`#F4F1EA` background, `#0F172A` navy text, `#10B981` emerald accents, pastel category badges) and layout hierarchy in `src/theme/tokens.ts`.
- **Parallel Module Generation**: Generating cohesive, strongly-typed modules together (`types/expense.ts`, `utils/currency.ts`, `CategoryBadge.tsx`, and picker modals) kept interfaces consistent from the start.
- **Automated Verification Loop**: Running `npx tsc --noEmit` and `npx eslint .` after every change caught type and hook issues immediately.

### Where Manual Review & Debugging Were Needed
- **Silent Fallback Bug on Non-Receipt Images**: The initial AI-generated extraction service fell back to a hardcoded `"Cafe Kumbuk"` receipt whenever an API key was missing or an image wasn't a receipt. We stepped in to refactor `receiptExtractor.ts` into an explicit 3-mode pipeline (`live-api`, `sample-preset`, `offline-blocked`) with strict `isReceipt` and missing-field validation.
- **React 19 / React Native 0.88 Ref Typing**: `tsc --noEmit` flagged `useRef<TextInput>(null)` and `useRef<ScrollView>(null)` incompatibilities in `ReviewReceiptScreen.tsx`; fixed by switching to `React.ComponentRef<typeof TextInput>` and `React.ComponentRef<typeof ScrollView>`.
- **Expo SDK 58 API Verification**: Checked `node_modules/expo-image-picker/build/ImagePicker.types.d.ts` directly to avoid deprecated `MediaTypeOptions` and use `mediaTypes: ['images']`.
- **ESLint Hook Rule in `ScanningOverlay.tsx`**: `react-hooks/set-state-in-effect` flagged a synchronous `setStepIndex(0)` call inside `useEffect`; refactored to timer-scheduled state updates with proper cleanup.
- **UX Polish for Non-Technical Users**: Replaced raw API/status error messages with plain-language copy, added a top-right `X` close button on the error popup, and removed hardcoded initial transactions so Recent Activity starts clean.

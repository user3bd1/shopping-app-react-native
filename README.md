# Shopping App — React Native

A cross-platform shopping app built with **React Native, Expo and TypeScript**. The app uses Expo Router file-based navigation, a tab layout with theming, and a payment flow.

<!-- Screenshots / demo GIF: add 3-4 screenshots (home, product detail, cart, payment) in docs/screenshots/ and link them here. -->

## Features

- Product browsing, including browsing products by title, with a tab-based mobile layout
- Wishlist and orders tabs
- Login flow with biometric support (Expo LocalAuthentication)
- Theme context for consistent light/dark styling
- Payment page flow
- Secure storage and local authentication support (Expo SecureStore / LocalAuthentication)
- Notifications, image picking and vector icons via Expo modules
- Typed routes with Expo Router

## Tech stack

- React Native 0.88 · React 19 · TypeScript
- Expo 58 · Expo Router · Expo Dev Client
- React Navigation · React Native Paper · Reanimated
- AsyncStorage · SecureStore

## Getting started

### Prerequisites

- Node.js (LTS recommended)
- Expo tooling: `npx expo` (no global install required)
- Android Studio / Xcode, or the Expo Go app for a quick preview

### Run locally

```bash
npm install
npx expo start
```

Then open the project in an Android emulator, iOS simulator, development build, or Expo Go from the Expo CLI output.

Useful scripts:

```bash
npm run android   # run on Android
npm run ios       # run on iOS
npm run web       # run on web
npm run lint      # lint with Expo ESLint
```

## Environment variables

Copy `.env.example` to `.env` and fill in your own values. Never commit a real `.env` file.

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_USERS` | Users API endpoint used by wishlist and orders screens |
| `EXPO_PUBLIC_PRODUCTSAPI` | Products API endpoint used when browsing products |
| `EXPO_PUBLIC_LOGININFO` | Login API endpoint used by the sign-in flow |
| `EXPO_BIOMETRIC_USER_ID_KEY` | Optional key name for the biometric user id (defaults to `biometric`) |

## Project structure

```text
src/
  app/          Expo Router routes and screens (components/ for shared UI, including tabs)
  context/      React context providers (e.g. theme)
  types/        Shared TypeScript types
  utils/        Helper utilities
assets/         Icons, splash and images
scripts/        Project scripts (e.g. reset-project)
```

## Roadmap

- [ ] Product search and filtering
- [ ] Cart persistence and order history
- [ ] End-to-end payment integration with a real provider in test mode
- [ ] Unit tests for cart and theme logic

## Licence

MIT — see [LICENSE](LICENSE).

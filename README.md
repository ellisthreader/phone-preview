# Phone Preview

Phone Preview is a lightweight Electron developer tool for testing a mobile web app inside realistic device frames.

It was built for the common workflow where a mobile app is running in the browser during development, but full-width desktop browser testing does not show the real mobile feel. Phone Preview opens a transparent desktop window, draws a device frame, and loads your app into a clipped phone-sized viewport.

![Phone Preview connection screen](docs/screenshots/phone-preview-connect.png)

![Phone Preview showing a mobile app in an iPhone frame](docs/screenshots/phone-preview-vibyra.png)

## What It Does

- Opens any local or remote mobile web URL inside a phone or tablet frame.
- Provides an in-app connection screen, so users can paste a URL or choose common dev-server presets.
- Keeps the app clipped to the device screen so modals, fixed nav bars, and overlays stay inside the phone.
- Provides calibrated device presets for iPhone, Pixel, Galaxy, foldable, and iPad layouts.
- Shows app console output in a small built-in console strip.
- Keeps the desktop window transparent, so the tool feels like a floating device instead of another browser tab.
- Locks the window aspect ratio by disabling manual resize distortion.

## How It Connects To Your App

Phone Preview does not run your app server. Your app server still runs normally.

For example, an Expo or React Native Web app might be running at:

```bash
http://localhost:8081
```

Phone Preview can load that URL from the connection screen. You can also pass the URL from the terminal:

```bash
./start-phone-preview.sh http://localhost:8081
```

The flow is:

1. You start your mobile web app server.
2. You open Phone Preview.
3. You paste the app URL or choose a preset like Expo, Vite, Next, or localhost.
4. Electron opens the app in a DOM `<webview>` clipped to the selected device screen.
5. Console messages from the app are forwarded to the top console strip.

Because the app is inside a real clipped webview, viewport-level UI such as modals and fixed navigation is contained by the phone screen rather than escaping into the desktop window.

## Install

```bash
git clone https://github.com/ellisthreader/phone-preview.git
cd phone-preview
npm install
```

## Run

Start your mobile web app first. Then run:

```bash
npm start
```

The connection screen opens inside the phone. Paste your app URL or choose one of the quick presets.

You can also pass the URL directly:

```bash
npm run preview -- http://localhost:8081
```

Or use the shell launcher:

```bash
./start-phone-preview.sh http://localhost:8081
```

If no URL is provided, the UI defaults the input to:

```bash
http://localhost:8081
```

## Common URLs

The connection screen includes quick buttons for the most common local dev ports.

```bash
# Expo web / Metro
./start-phone-preview.sh http://localhost:8081

# Alternate Expo port
./start-phone-preview.sh http://localhost:8082

# Older Expo web workflows
./start-phone-preview.sh http://localhost:19006

# Vite / React
./start-phone-preview.sh http://localhost:5173

# Next.js / Create React App
./start-phone-preview.sh http://localhost:3000
```

## Device Presets

The dropdown includes common devices across:

- iPhone 12 through iPhone 16 families
- iPhone SE
- Google Pixel 7, 8, and 9 variants
- Samsung Galaxy S and A series
- Samsung Galaxy Fold and Flip screens
- iPad mini, Air, and Pro layouts

The presets use full-screen CSS viewport dimensions plus DPR metadata. They are intended for app-style previewing, not shortened browser-chrome heights.

## Console Viewer

The top strip shows recent console output from the app running inside the phone.

- `Console` opens a transparent log panel over the phone screen.
- `Refresh` reloads the app webview without changing the selected device.
- `Clear` resets the log list.
- Warnings and errors are highlighted.

This makes it easier to debug layout or runtime issues without switching to a separate DevTools window.

## Why This Is Useful

Phone Preview is useful when you want to:

- test mobile UI without constantly opening a physical phone;
- demo a mobile product in a cleaner way than a browser tab;
- check modal and navigation behavior at device dimensions;
- compare layout across multiple device classes quickly;
- present work in a portfolio or engineering demo with a polished visual frame.

## Accuracy

Phone Preview aims to be practical and close to real mobile output, but it is still an Electron tool.

It does match:

- selected CSS viewport size;
- device aspect ratio;
- approximate DPR metadata;
- touch-friendly, phone-sized app rendering;
- clipping behavior for modals and fixed overlays.

It does not fully replace:

- Apple Simulator;
- Android Emulator;
- a physical device;
- real Safari/iOS browser behavior.

iOS, Android, and iPadOS can vary based on display zoom, browser UI, split view, and OS settings. Treat Phone Preview as a fast, polished development preview rather than a certification-grade simulator.

## Project Structure

```text
phone-preview/
  electron-main.js              # Electron shell, device frames, webview, console bridge
  start-phone-preview.sh        # Portable launcher
  docs/screenshots/             # README screenshots
  package.json                  # npm scripts and Electron dependency
```

## Development

Syntax check:

```bash
npm run check
```

Launch against a local app:

```bash
npm run preview -- http://localhost:8081
```

## License

MIT

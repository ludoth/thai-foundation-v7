# Building the iOS app

The web app lives at the repo root (GitHub Pages serves it as-is).
`npm run build` copies it into `www/`, and Capacitor wraps `www/` into the Xcode project in `ios/`.

## One-time setup on the Mac

1. Install Xcode from the Mac App Store, open it once and accept the licence.
2. Install Node 24 or newer (`brew install node`, or from nodejs.org).
3. Clone this repo, then in its folder run `npm install`.

## Run it

    npm run ios

This rebuilds `www/`, syncs it into the Xcode project and opens Xcode.
In Xcode pick an iPhone simulator (or your plugged-in iPhone) and press ▶.

After changing any HTML/JS, run `npm run sync` again (Xcode can stay open).

## Before uploading to the App Store

- Xcode → App target → Signing & Capabilities: choose your Apple Developer team.
- Bundle ID is `com.ludoth.thaifoundation` (can only be changed before the first upload).
- Bump the version under General → Identity for each release.
- Product → Archive, then Distribute App → App Store Connect.

iPhone only, portrait only (it still runs on iPad in iPhone mode).

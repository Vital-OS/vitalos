> Current family status, release evidence and outstanding acceptance: [session handoff](../../../docs/ARBEITSSTAND-2026-11-28.md#8-twa-familie-und-native-artefakte). The older single-Fitness output paths below are historical; use the flavor paths from the family section.

# VitalOS product TWA family

Generated with Bubblewrap Core 1.27.0 from `vos-fitness/public/manifest.json`. It opens `https://vitalos-fitness-prod.web.app/` and targets Android API 36. The package `at.vitalos.fitness` is provisional until confirmed. Release signing identity, Digital Asset Links, Store upload and device acceptance remain open.

`gradlew assembleDebug` builds a debug APK when JDK 17 and the Android SDK with platform 36/build tools are installed. `gradlew bundleRelease` creates an unsigned release bundle. Use a dedicated upload key and Play App Signing for a future signed upload; keep keystores outside Git. The website must publish `.well-known/assetlinks.json` with the correct app package and signing fingerprints before the app can open as a verified Trusted Web Activity. See `docs/PRODUCT-CHECKOUT.md`.

The Android browser helper requires Android 7 (API 24) or newer. Local `assembleDebug` and `bundleRelease` builds succeeded with JDK 17, SDK 36 and build tools 36.0.0. The AAB was verified as unsigned and the APK has not been installed or accepted on a device. Both point to the product web origin. Hosting is published; Digital Asset Links remain pending.

`bubblewrap update` regenerates project files from `twa-manifest.json` and can overwrite manual changes. The production web manifest and icons must be reachable before using it.

## Verification 2026-11-28

`JAVA_HOME=/usr/lib/jvm/java-17-openjdk ANDROID_HOME=/home/alpha/Android/Sdk ANDROID_USER_HOME=/home/alpha/.android ./gradlew --no-daemon --max-workers=1 assembleDebug bundleRelease` passed. Debug APK signature verified with `apksigner`; package `at.vitalos.fitness`, target API36. Release AAB is unsigned. Outputs: `app/build/outputs/apk/debug/app-debug.apk` and `app/build/outputs/bundle/release/app-release.aab`.

Product Fitness Hosting now includes the navigation and Logbuch maintenance fixes (shared source `e84ee6a`); the wrapper requires no native change for these fixes. Live Digital Asset Links are still empty, so verified TWA trust, release signing, device acceptance and Store upload remain open.

## Product TWA family (2026-11-28)

This historical directory now contains one shared Android project with five Gradle
product flavors. `apps.json` is the registry for package ID, title, host and entry.
Package IDs remain provisional until Store registration. VitalOS TWA uses
`at.vitalos.twa` separately from the existing Capacitor app `com.vitalos.app`.

| Flavor | Package | Product launch URL |
| --- | --- | --- |
| fitness | at.vitalos.fitness | https://vitalos-fitness-prod.web.app/ |
| vitalos | at.vitalos.twa | https://vitalos-prod.web.app/ |
| sixpack | at.vitalos.sixpack | https://vitalos-prod.web.app/#sixpack |
| fuel | at.vitalos.fuel | https://vitalos-prod.web.app/#fuel |
| skills | at.vitalos.skills | https://vitalos-prod.web.app/#skills |

6Pack, Fuel and Skills are independent launcher/install entries into their product
Shell areas. Their web runtime, account and web manifest remain those of the
product Shell. Their Android icons use the existing app icons. Only VitalOS and
Fitness advertise external Android App Links, one per host; section launchers
would otherwise compete for the same host since URL fragments cannot distinguish
Android intent filters.

Build all APKs serially: `./gradlew --no-daemon --max-workers=1 assembleDebug`.
Single example: `./gradlew --no-daemon --max-workers=1 assembleSkillsDebug`.
Outputs: `app/build/outputs/apk/<flavor>/debug/app-<flavor>-debug.apk`.
Unsigned bundles: `bundleRelease`, under `outputs/bundle/<flavor>Release/`.
The manual `product-twa.yml` workflow builds and retains the whole family.
Release signing, publishing each package's correct SHA-256 certificate in Digital
Asset Links, and authenticated Android acceptance are still required for release.

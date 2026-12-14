# Physical-device testing — Android preview APK

**Purpose:** Verify that a GitHub Actions-produced APK installs and the current application shell behaves correctly on a real Android phone.

This is a manual smoke-test checklist for the foundation build. It is not a claim that image import, editing, processing or export features exist.

## Get the APK

1. Open the [Android Preview APK workflow](../../actions/workflows/android-apk.yml).
2. Select **Run workflow** and choose the `main` branch.
3. Wait for the run to complete successfully.
4. Open the completed run and find its **Artifacts** section.
5. Download `PixelPrep-Android-preview-<run number>` and extract `PixelPrep-preview.apk`.

The workflow artifact is retained for 14 days. It is a preview APK for direct device installation, not a Play Store release.

## Install on the phone

1. Transfer the APK to the Android phone, or download it directly from the GitHub Actions run.
2. Open the APK from Downloads or the file manager.
3. When Android asks, allow the selected installer app (for example, Files or the browser) to install unknown apps.
4. Install PixelPrep.
5. After installation, return to Android settings and disable that install permission if it is no longer needed.

If Android reports that the package conflicts with an already installed copy, check whether that copy was signed with a different key. Only uninstall the older test copy when its local app data is no longer needed.

## Foundation phone smoke test

Record each item as **Pass**, **Fail** or **Not tested**.

| ID | Test | Expected result |
| --- | --- | --- |
| P01 | APK installation | Android installs the APK without a package parsing or signature error. |
| P02 | Cold launch | PixelPrep opens without crashing or showing a blank screen. |
| P03 | Home screen | Brand header, hero section and four workspace cards render. |
| P04 | Screen fit | Text and cards remain readable; no content is clipped horizontally on the device. |
| P05 | Scrolling | The page scrolls smoothly to the local-first note and footer. |
| P06 | System bars and safe areas | Status icons sit entirely above the PixelPrep brand header; the header, scroll content and footer do not sit beneath system UI or the navigation area. |
| P07 | Background and resume | Switching to another app and returning does not crash or corrupt the screen. |
| P08 | Relaunch | Force-stopping and reopening the app returns to the home screen without a crash. |
| P09 | Offline launch | With airplane mode enabled, the app still opens and displays its current shell. |
| P10 | Permissions | The current shell does not unexpectedly ask for photo, media, camera or location permissions. |

## 0.1.0 observation and 0.1.1 retest

The first physical-device launch and home-screen rendering were successful. The supplied screenshots revealed that the Android status bar overlaps the top brand/header area. Version 0.1.1 adds a root safe-area provider and applies safe-area insets around the home screen.

P06 must be retested on the 0.1.1 APK. Check both the top status-bar boundary and the bottom navigation area. Do not mark this correction as verified until it has been observed on the physical phone.

## Not part of the foundation build

The current shell does not yet implement image selection, media permissions, image decoding, editing controls, file export, saved projects or batch processing. Do not mark those workflows as passed during the foundation smoke test.

## Report a result

Please capture:

- Phone model:
- Android version:
- App version shown in the header:
- GitHub Actions run URL:
- APK install result:
- Test IDs passed:
- Test IDs failed:
- Screenshot or screen recording (when useful):
- Crash or error details:

For a crash, capture the exact visible message and the step that caused it. When a computer with Android Platform Tools is available, a log can be collected with:

```powershell
adb logcat -d -t 1500 > pixelprep-android-log.txt
```

Review the file for PixelPrep-related entries before sharing it; logs can contain unrelated personal device information.

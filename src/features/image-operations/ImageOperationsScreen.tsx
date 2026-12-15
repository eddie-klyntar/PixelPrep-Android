import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { SaveFormat } from "expo-image-manipulator";
import * as Sharing from "expo-sharing";

import { colors, radii, spacing } from "@/theme/tokens";

const MAX_EDGE = 2048;

type SelectedImage = {
  uri: string;
  fileName: string;
  width: number;
  height: number;
  fileSize?: number;
  mimeType?: string;
};

function formatBytes(bytes?: number): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) {
    return "Size unavailable";
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function outputFormat(mimeType?: string): SaveFormat {
  return mimeType === "image/png" ? SaveFormat.PNG : SaveFormat.JPEG;
}

function outputMimeType(format: SaveFormat): string {
  return format === SaveFormat.PNG ? "image/png" : "image/jpeg";
}

function ActionButton({
  label,
  onPress,
  disabled = false,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.actionButton,
        secondary ? styles.secondaryButton : styles.primaryButton,
        disabled ? styles.disabledButton : null,
        pressed && !disabled ? styles.pressedButton : null,
      ]}
    >
      <Text style={[styles.actionButtonText, secondary ? styles.secondaryButtonText : null]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function ImageOperationsScreen() {
  const [selected, setSelected] = useState<SelectedImage | null>(null);
  const [workingUri, setWorkingUri] = useState<string | null>(null);
  const [workingWidth, setWorkingWidth] = useState(0);
  const [workingHeight, setWorkingHeight] = useState(0);
  const [workingMimeType, setWorkingMimeType] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const hasImage = selected !== null && workingUri !== null;
  const hasChanges = hasImage && workingUri !== selected.uri;
  const canResize = hasImage && Math.max(workingWidth, workingHeight) > MAX_EDGE;

  async function chooseImage() {
    setError(null);
    setNotice(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        allowsMultipleSelection: false,
        exif: true,
        quality: 1,
      });

      if (result.canceled || result.assets.length === 0) return;

      const asset = result.assets[0];
      const image: SelectedImage = {
        uri: asset.uri,
        fileName: asset.fileName ?? "Selected image",
        width: asset.width,
        height: asset.height,
        fileSize: asset.fileSize ?? undefined,
        mimeType: asset.mimeType ?? undefined,
      };

      setSelected(image);
      setWorkingUri(image.uri);
      setWorkingWidth(image.width);
      setWorkingHeight(image.height);
      setWorkingMimeType(image.mimeType);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image picker could not be opened.");
    }
  }

  async function transformImage(kind: "rotate" | "resize") {
    if (!selected || !workingUri || busy) return;

    setBusy(true);
    setBusyLabel(kind === "rotate" ? "Rotating image…" : "Resizing image…");
    setError(null);
    setNotice(null);

    try {
      const format = outputFormat(selected.mimeType);
      const actions: ImageManipulator.Action[] = [];

      if (kind === "rotate") {
        actions.push({ rotate: 90 });
      } else {
        const longestEdge = Math.max(workingWidth, workingHeight);
        if (longestEdge <= MAX_EDGE) {
          setNotice(`This image is already within the ${MAX_EDGE}px limit.`);
          return;
        }
        const scale = MAX_EDGE / longestEdge;
        actions.push({
          resize: {
            width: Math.max(1, Math.round(workingWidth * scale)),
            height: Math.max(1, Math.round(workingHeight * scale)),
          },
        });
      }

      // SDK 59's manipulateAsync API writes a new cache file; the source URI is untouched.
      const result = await ImageManipulator.manipulateAsync(workingUri, actions, {
        format,
        compress: format === SaveFormat.PNG ? 1 : 0.92,
      });

      setWorkingUri(result.uri);
      setWorkingWidth(result.width);
      setWorkingHeight(result.height);
      setWorkingMimeType(outputMimeType(format));
      setNotice(
        kind === "rotate"
          ? "Rotated a new working copy. Your selected original is unchanged."
          : `Resized a new working copy to fit within ${MAX_EDGE}px. Your selected original is unchanged.`,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image operation failed.");
    } finally {
      setBusy(false);
      setBusyLabel("");
    }
  }

  function resetImage() {
    if (!selected || busy) return;
    setWorkingUri(selected.uri);
    setWorkingWidth(selected.width);
    setWorkingHeight(selected.height);
    setWorkingMimeType(selected.mimeType);
    setError(null);
    setNotice("Working copy reset. The selected original is unchanged.");
  }

  async function shareImage() {
    if (!workingUri || busy) return;

    setBusy(true);
    setBusyLabel("Preparing export…");
    setError(null);
    setNotice(null);

    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        setError("The Android share sheet is not available on this device.");
        return;
      }

      await Sharing.shareAsync(workingUri, {
        mimeType: workingMimeType ?? "image/jpeg",
        dialogTitle: "Export image copy",
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image could not be shared.");
    } finally {
      setBusy(false);
      setBusyLabel("");
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "right", "bottom", "left"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back to workspaces"
            style={styles.backButton}
          >
            <Text style={styles.backGlyph}>←</Text>
          </Pressable>
          <View style={styles.topBarCopy}>
            <Text style={styles.eyebrow}>WORKSPACE 01 · MILESTONE 01</Text>
            <Text style={styles.screenTitle}>Image Operations</Text>
          </View>
          <View style={styles.versionPill}><Text style={styles.versionText}>0.2.0</Text></View>
        </View>

        <View style={styles.intro}>
          <Text style={styles.introTitle}>Prepare an image.</Text>
          <Text style={styles.introDescription}>
            Choose a photo, make a controlled adjustment and export a separate copy.
          </Text>
        </View>

        {!hasImage ? (
          <View style={styles.emptyPanel}>
            <View style={styles.emptyIcon}><Text style={styles.emptyIconText}>＋</Text></View>
            <Text style={styles.emptyTitle}>Start with an image</Text>
            <Text style={styles.emptyDescription}>
              Pick one image from your device. PixelPrep works on a local copy and does not upload it.
            </Text>
            <ActionButton label="Choose an image" onPress={chooseImage} />
            <Text style={styles.supportNote}>Single image · JPEG, PNG, WebP and device-supported formats</Text>
          </View>
        ) : (
          <>
            <View style={styles.previewCard}>
              <View style={styles.previewHeader}>
                <Text style={styles.panelEyebrow}>WORKING PREVIEW</Text>
                <Text style={styles.previewDimensions}>{workingWidth} × {workingHeight}</Text>
              </View>
              <View style={styles.imageFrame}>
                <Image
                  source={{ uri: workingUri! }}
                  style={styles.previewImage}
                  resizeMode="contain"
                  accessibilityLabel="Selected image preview"
                />
                {busy ? (
                  <View style={styles.busyOverlay}>
                    <ActivityIndicator size="large" color={colors.accent} />
                    <Text style={styles.busyText}>{busyLabel}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.fileName} numberOfLines={2}>{selected.fileName}</Text>
              <Text style={styles.fileMeta}>
                ORIGINAL {selected.width} × {selected.height} · {formatBytes(selected.fileSize)}
              </Text>
            </View>

            <View style={styles.sectionHeading}>
              <Text style={styles.panelEyebrow}>OPERATIONS</Text>
              <Text style={styles.sectionHint}>Applied to a separate working copy</Text>
            </View>

            <View style={styles.operationGrid}>
              <ActionButton
                label="Rotate 90°"
                onPress={() => transformImage("rotate")}
                disabled={busy}
              />
              <ActionButton
                label={canResize ? "Fit within 2048 px" : "Within 2048 px"}
                onPress={() => transformImage("resize")}
                disabled={busy || !canResize}
                secondary
              />
            </View>

            <View style={styles.operationGrid}>
              <ActionButton
                label="Reset original"
                onPress={resetImage}
                disabled={busy || !hasChanges}
                secondary
              />
              <ActionButton
                label="Choose another"
                onPress={chooseImage}
                disabled={busy}
                secondary
              />
            </View>

            <ActionButton
              label={busy ? "Working…" : "Share / export copy"}
              onPress={shareImage}
              disabled={busy}
            />
          </>
        )}

        {error ? <View style={styles.messageError}><Text style={styles.messageText}>{error}</Text></View> : null}
        {notice ? <View style={styles.messageNotice}><Text style={styles.messageText}>{notice}</Text></View> : null}

        <View style={styles.safetyNote}>
          <View style={styles.safetyDot} />
          <View style={styles.safetyCopy}>
            <Text style={styles.safetyTitle}>Original stays untouched.</Text>
            <Text style={styles.safetyDescription}>
              Rotate and resize create a new cached working copy. Share / export opens Android's
              system share sheet; choose a destination such as Files or another compatible app.
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>PIXELPREP MOBILE · LOCAL IMAGE WORKFLOW</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: 40, gap: spacing.lg },
  topBar: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  backButton: {
    width: 42, height: 42, borderRadius: radii.md, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center",
  },
  backGlyph: { color: colors.ink, fontSize: 25, lineHeight: 28 },
  topBarCopy: { flex: 1, gap: 3 },
  eyebrow: { color: colors.muted, fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  screenTitle: { color: colors.ink, fontSize: 20, lineHeight: 24, fontWeight: "800", letterSpacing: -0.5 },
  versionPill: { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 7 },
  versionText: { color: colors.inkSoft, fontSize: 10, fontWeight: "800" },
  intro: { gap: 5, paddingTop: spacing.sm },
  introTitle: { color: colors.ink, fontSize: 27, lineHeight: 32, fontWeight: "800", letterSpacing: -0.8 },
  introDescription: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  emptyPanel: {
    padding: spacing.xl, borderRadius: radii.lg, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.line, alignItems: "center", gap: spacing.md,
  },
  emptyIcon: {
    width: 58, height: 58, borderRadius: 18, backgroundColor: colors.ink,
    alignItems: "center", justifyContent: "center",
  },
  emptyIconText: { color: colors.accent, fontSize: 32, lineHeight: 36, fontWeight: "500" },
  emptyTitle: { color: colors.ink, fontSize: 19, fontWeight: "800" },
  emptyDescription: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: "center" },
  supportNote: { color: colors.muted, fontSize: 9, lineHeight: 14, textAlign: "center" },
  previewCard: { padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: spacing.sm },
  previewHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  panelEyebrow: { color: colors.muted, fontSize: 9, fontWeight: "900", letterSpacing: 1.1 },
  previewDimensions: { color: colors.inkSoft, fontSize: 10, fontWeight: "800", fontVariant: ["tabular-nums"] },
  imageFrame: { height: 300, borderRadius: radii.md, overflow: "hidden", backgroundColor: "#18211C", alignItems: "center", justifyContent: "center" },
  previewImage: { width: "100%", height: "100%" },
  busyOverlay: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "#18211CDD", alignItems: "center", justifyContent: "center", gap: spacing.md },
  busyText: { color: colors.onInk, fontSize: 12, fontWeight: "700" },
  fileName: { color: colors.ink, fontSize: 12, fontWeight: "800" },
  fileMeta: { color: colors.muted, fontSize: 9, fontWeight: "700", letterSpacing: 0.35 },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionHint: { color: colors.muted, fontSize: 9 },
  operationGrid: { flexDirection: "row", gap: spacing.sm },
  actionButton: {
    minHeight: 48, flex: 1, borderRadius: radii.md, paddingHorizontal: spacing.md,
    alignItems: "center", justifyContent: "center", borderWidth: 1,
  },
  primaryButton: { backgroundColor: colors.ink, borderColor: colors.ink },
  secondaryButton: { backgroundColor: colors.surface, borderColor: colors.line },
  disabledButton: { opacity: 0.42 },
  pressedButton: { opacity: 0.78 },
  actionButtonText: { color: colors.onInk, fontSize: 12, fontWeight: "800", textAlign: "center" },
  secondaryButtonText: { color: colors.ink, },
  messageError: { padding: spacing.md, borderRadius: radii.md, backgroundColor: "#F7E2DE", borderWidth: 1, borderColor: "#E4BDB5" },
  messageNotice: { padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.line },
  messageText: { color: colors.ink, fontSize: 11, lineHeight: 16 },
  safetyNote: {
    padding: spacing.lg, borderRadius: radii.md, backgroundColor: colors.surfaceMuted,
    flexDirection: "row", gap: spacing.md, alignItems: "flex-start",
  },
  safetyDot: { width: 9, height: 9, borderRadius: 4, backgroundColor: colors.inkSoft, marginTop: 4 },
  safetyCopy: { flex: 1, gap: 5 },
  safetyTitle: { color: colors.ink, fontSize: 12, fontWeight: "900" },
  safetyDescription: { color: colors.muted, fontSize: 10, lineHeight: 16 },
  footer: { color: colors.muted, fontSize: 8, fontWeight: "800", letterSpacing: 0.8, textAlign: "center", marginTop: spacing.sm },
});

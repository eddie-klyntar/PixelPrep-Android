import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { WorkspaceCard } from "@/components/WorkspaceCard";
import { workspaces } from "@/features/home/workspaces";
import { colors, radii, spacing } from "@/theme/tokens";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.screen} edges={["top", "right", "bottom", "left"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brandMark}><View style={styles.brandMarkInner} /></View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandName}>PIXELPREP</Text>
            <Text style={styles.brandEdition}>MOBILE WORKSHOP</Text>
          </View>
          <View style={styles.headerSpacer} />
          <View style={styles.versionTag}>
            <Text style={styles.versionText}>{Constants.expoConfig?.version ?? "0.2.0"}</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroEyebrowRow}>
            <View style={styles.liveDot} />
            <Text style={styles.heroEyebrow}>ANDROID · OFFLINE-FIRST</Text>
          </View>
          <Text style={styles.heroTitle}>A better place to shape your assets.</Text>
          <Text style={styles.heroDescription}>
            A focused creative workbench for preparing, refining and organising the things you make.
          </Text>
          <View style={styles.heroFooter}>
            <Text style={styles.heroFooterLabel}>FIRST WORKSPACE</Text>
            <Text style={styles.heroFooterValue}>MILESTONE 01 / 04</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>THE WORKSHOP</Text>
            <Text style={styles.sectionTitle}>Workspaces</Text>
          </View>
          <Text style={styles.sectionCount}>04 AREAS</Text>
        </View>

        <View style={styles.grid}>
          {workspaces.map((workspace) => (
            <WorkspaceCard
              key={workspace.id}
              workspace={workspace}
              onPress={workspace.id === "image-operations" ? () => router.push("/image-operations") : undefined}
            />
          ))}
        </View>

        <View style={styles.note}>
          <View style={styles.noteMarker} />
          <View style={styles.noteCopy}>
            <Text style={styles.noteTitle}>Built to work locally.</Text>
            <Text style={styles.noteDescription}>
              Your assets stay yours. Image operations run on this device; no upload is required.
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>PIXELPREP MOBILE</Text>
          <Text style={styles.footerText}>IMAGE OPERATIONS · M1</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.xl, paddingTop: 18, paddingBottom: 36 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  brandMark: {
    width: 36, height: 36, borderRadius: 11, backgroundColor: colors.ink,
    alignItems: "center", justifyContent: "center"
  },
  brandMarkInner: {
    width: 13, height: 13, borderRadius: 4, backgroundColor: colors.accent,
    transform: [{ rotate: "45deg" }]
  },
  brandCopy: { marginLeft: 10, gap: 2 },
  brandName: { color: colors.ink, fontSize: 14, fontWeight: "900", letterSpacing: 1.15 },
  brandEdition: { color: colors.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.1 },
  headerSpacer: { flex: 1 },
  versionTag: {
    backgroundColor: colors.surfaceMuted, paddingHorizontal: 10,
    paddingVertical: 7, borderRadius: radii.pill
  },
  versionText: { color: colors.inkSoft, fontSize: 10, fontWeight: "700", letterSpacing: 0.4 },
  hero: {
    minHeight: 246, padding: 22, borderRadius: radii.lg,
    backgroundColor: colors.ink, justifyContent: "space-between", marginBottom: spacing.section
  },
  heroEyebrowRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent },
  heroEyebrow: {
    color: colors.onInkMuted, fontSize: 9, fontWeight: "800", letterSpacing: 1.25
  },
  heroTitle: {
    maxWidth: 285, marginTop: 24, color: colors.onInk, fontSize: 31,
    lineHeight: 36, fontWeight: "800", letterSpacing: -1.2
  },
  heroDescription: {
    maxWidth: 285, marginTop: 12, color: colors.onInkMuted, fontSize: 13, lineHeight: 20
  },
  heroFooter: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    marginTop: 28, paddingTop: 14, borderTopWidth: 1, borderTopColor: "#405047"
  },
  heroFooterLabel: {
    color: colors.onInkMuted, fontSize: 8, fontWeight: "800", letterSpacing: 1.1
  },
  heroFooterValue: {
    color: colors.accent, fontSize: 9, fontWeight: "800", letterSpacing: 0.6
  },
  sectionHeader: {
    flexDirection: "row", alignItems: "flex-end",
    justifyContent: "space-between", marginBottom: spacing.lg
  },
  sectionEyebrow: { color: colors.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.3 },
  sectionTitle: {
    marginTop: 4, color: colors.ink, fontSize: 25,
    lineHeight: 30, fontWeight: "800", letterSpacing: -0.8
  },
  sectionCount: {
    marginBottom: 4, color: colors.muted, fontSize: 9, fontWeight: "800", letterSpacing: 0.8
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  note: {
    marginTop: spacing.xl, padding: spacing.lg, flexDirection: "row",
    alignItems: "flex-start", gap: spacing.md, borderWidth: 1,
    borderColor: colors.line, borderRadius: radii.md, backgroundColor: colors.surfaceMuted
  },
  noteMarker: {
    width: 9, height: 9, marginTop: 4, borderRadius: 3, backgroundColor: colors.inkSoft
  },
  noteCopy: { flex: 1, gap: 4 },
  noteTitle: { color: colors.ink, fontSize: 13, fontWeight: "800" },
  noteDescription: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  footer: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.xxl },
  footerText: { color: colors.muted, fontSize: 8, fontWeight: "800", letterSpacing: 0.75 }
});

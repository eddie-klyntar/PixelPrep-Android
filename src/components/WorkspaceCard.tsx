import { Pressable, StyleSheet, Text, View } from "react-native";

import type { WorkspaceDefinition } from "@/features/home/workspaces";
import { colors, radii, spacing } from "@/theme/tokens";

type WorkspaceCardProps = {
  workspace: WorkspaceDefinition;
  onPress?: () => void;
};

function getStatusStyle(status: WorkspaceDefinition["status"]) {
  if (status === "SCOPE REVIEW") {
    return { backgroundColor: colors.statusReview, color: "#76521F" };
  }
  if (status === "MILESTONE 01") {
    return { backgroundColor: colors.accent, color: colors.accentInk };
  }
  return { backgroundColor: colors.statusPlanned, color: colors.muted };
}

export function WorkspaceCard({ workspace, onPress }: WorkspaceCardProps) {
  const statusStyle = getStatusStyle(workspace.status);
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && onPress ? styles.cardPressed : null]}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ disabled: !onPress }}
      accessibilityLabel={onPress ? `Open ${workspace.title}` : `${workspace.title}, not available yet`}
    >
      <View style={styles.cardTop}>
        <Text style={styles.index}>{workspace.index}</Text>
        <View style={[styles.status, { backgroundColor: statusStyle.backgroundColor }]}>
          <Text style={[styles.statusText, { color: statusStyle.color }]}>{workspace.status}</Text>
        </View>
      </View>
      <View style={styles.cardCopy}>
        <Text style={styles.title}>{workspace.title}</Text>
        <Text style={styles.description}>{workspace.description}</Text>
      </View>
      <View style={styles.cardBottom}>
        <View style={styles.rule} />
        <Text style={styles.arrow} accessibilityElementsHidden>{onPress ? "↗" : "·"}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 184, flexBasis: "47%", flexGrow: 1, padding: spacing.lg,
    borderRadius: radii.md, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.line, justifyContent: "space-between"
  },
  cardPressed: { opacity: 0.82, borderColor: colors.inkSoft },
  cardTop: {
    minHeight: 25, flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", gap: spacing.xs
  },
  index: { color: colors.muted, fontSize: 12, fontWeight: "700", letterSpacing: 1.2 },
  status: { paddingHorizontal: 7, paddingVertical: 5, borderRadius: radii.pill },
  statusText: { fontSize: 8, fontWeight: "800", letterSpacing: 0.45 },
  cardCopy: { gap: spacing.sm, paddingTop: spacing.md, paddingBottom: spacing.lg },
  title: {
    color: colors.ink, fontSize: 17, lineHeight: 21,
    fontWeight: "700", letterSpacing: -0.4
  },
  description: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  cardBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rule: { width: 32, height: 3, borderRadius: radii.pill, backgroundColor: colors.line },
  arrow: { color: colors.inkSoft, fontSize: 18, fontWeight: "600" }
});

import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

type HUDProps = {
  score: number;
  bestScore: number;
  nextQueue: number[];
  onOpenHelp: () => void;
};

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

export function HUD({ score, bestScore, nextQueue, onOpenHelp }: HUDProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>Number Drop</Text>
          <Text style={styles.subtitle}>Drop tiles, chain merges, build score.</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={onOpenHelp} style={styles.helpButton}>
          <Text style={styles.helpButtonText}>Help</Text>
        </Pressable>
      </View>
      <View style={styles.statsRow}>
        <StatCard label="Score" value={score} />
        <StatCard label="Best" value={bestScore} />
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Next</Text>
          <Text style={styles.queueValue}>{nextQueue.join(" ")}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  titleWrap: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 32,
    fontWeight: "800",
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  helpButton: {
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: "rgba(255, 255, 255, 0.6)",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  helpButtonText: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  statsRow: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.panel,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  statLabel: {
    color: theme.colors.textOnAccent,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  statValue: {
    color: theme.colors.textOnAccent,
    fontSize: 24,
    fontWeight: "800",
  },
  queueValue: {
    color: theme.colors.textOnAccent,
    fontSize: 18,
    fontWeight: "800",
  },
});

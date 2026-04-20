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
          <Text style={styles.eyebrow}>Precision Merge Arcade</Text>
          <Text style={styles.title}>Number Drop</Text>
          <Text style={styles.subtitle}>Build controlled chains, protect your lanes, and cash in huge combo turns.</Text>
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
    gap: theme.spacing.lg,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: "rgba(255, 209, 153, 0.14)",
    backgroundColor: "rgba(38, 30, 29, 0.88)",
    padding: theme.spacing.lg,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.34,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 28,
    elevation: 14,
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
  eyebrow: {
    color: theme.colors.accentSoft,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 40,
    lineHeight: 40,
    fontWeight: "900",
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 220,
  },
  helpButton: {
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: "rgba(255, 236, 205, 0.12)",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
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
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: theme.radius.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  statLabel: {
    color: theme.colors.accentSoft,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  statValue: {
    color: theme.colors.textPrimary,
    fontSize: 22,
    fontWeight: "900",
    marginTop: theme.spacing.sm,
  },
  queueValue: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: "900",
    marginTop: theme.spacing.sm,
  },
});

import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

type ResultModalProps = {
  visible: boolean;
  score: number;
  bestScore: number;
  onRestart: () => void;
};

export function ResultModal({ visible, score, bestScore, onRestart }: ResultModalProps) {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.backdrop}>
      <View accessibilityRole="alert" style={styles.card}>
        <Text style={styles.title}>Final Score</Text>
        <View style={styles.statRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Score</Text>
            <Text style={styles.statValue}>{score}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Best</Text>
            <Text style={styles.statValue}>{bestScore}</Text>
          </View>
        </View>
        <Pressable accessibilityRole="button" onPress={onRestart} style={styles.button}>
          <Text style={styles.buttonText}>Try Again</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(60, 58, 50, 0.6)",
    padding: theme.spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    alignItems: "center",
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
  },
  statRow: {
    width: "100%",
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.panelMuted,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
    alignItems: "center",
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  statValue: {
    color: theme.colors.textPrimary,
    fontSize: 24,
    fontWeight: "800",
  },
  button: {
    minWidth: 160,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.textPrimary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    alignItems: "center",
  },
  buttonText: {
    color: theme.colors.textOnAccent,
    fontSize: 16,
    fontWeight: "800",
  },
});

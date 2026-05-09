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
        <Text style={styles.eyebrow}>Reactor Offline</Text>
        <Text style={styles.title}>Final Score</Text>
        <Text style={styles.subtitle}>Build wider chains, charge power tiles, and push the grid toward 4096.</Text>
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
    backgroundColor: "rgba(1, 7, 12, 0.76)",
    padding: theme.spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(127, 231, 255, 0.34)",
    backgroundColor: "rgba(2, 17, 25, 0.98)",
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    alignItems: "center",
  },
  eyebrow: {
    color: theme.colors.accentStrong,
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  statRow: {
    width: "100%",
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(127, 231, 255, 0.18)",
    backgroundColor: "rgba(255,255,255,0.055)",
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
    alignItems: "center",
  },
  statLabel: {
    color: theme.colors.accentSoft,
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
    backgroundColor: theme.colors.accentStrong,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    alignItems: "center",
  },
  buttonText: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: "900",
  },
});

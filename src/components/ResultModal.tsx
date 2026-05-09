import { StyleSheet, Text, View } from "react-native";
import { VaultButton } from "@/components/ui/VaultButton";
import { VaultPanel } from "@/components/ui/VaultPanel";
import { VaultStat } from "@/components/ui/VaultStat";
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
      <View accessibilityRole="alert" style={styles.cardFrame}>
        <VaultPanel style={styles.card}>
          <Text style={styles.eyebrow}>Reactor Offline</Text>
          <Text style={styles.title}>Final Score</Text>
          <Text style={styles.subtitle}>Build wider chains, charge power tiles, and push the grid toward 4096.</Text>
          <View style={styles.statRow}>
            <VaultStat label="Score" value={score} tone="hot" style={styles.statCard} />
            <VaultStat label="Best" value={bestScore} style={styles.statCard} />
          </View>
          <VaultButton label="Try Again" onPress={onRestart} style={styles.button} textStyle={styles.buttonText} />
        </VaultPanel>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(5, 4, 4, 0.78)",
    padding: theme.spacing.lg,
  },
  cardFrame: {
    width: "100%",
    maxWidth: 360,
  },
  card: {
    width: "100%",
    borderColor: "rgba(255, 214, 129, 0.32)",
    backgroundColor: "rgba(42, 27, 18, 0.96)",
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    alignItems: "center",
    shadowColor: theme.colors.accentStrong,
    shadowOpacity: 0.18,
  },
  eyebrow: {
    color: theme.colors.accentSoft,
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
    alignItems: "center",
  },
  button: {
    minWidth: 172,
  },
  buttonText: {
    textTransform: "none",
    letterSpacing: 0,
  },
});

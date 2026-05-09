import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { VaultButton } from "@/components/ui/VaultButton";
import { theme } from "@/constants/theme";

type HelpSection = {
  title: string;
  body: string;
  tip: string;
};

type HowToPlaySheetProps = {
  visible: boolean;
  onClose: () => void;
};

const sections: HelpSection[] = [
  {
    title: "1. Aim at a lane",
    body: "Tap any lane on the board. The glowing landing cell shows exactly where the active tile will appear.",
    tip: "Tip: If you cannot see the glow, tap another lane and watch the highlight move.",
  },
  {
    title: "2. Press Drop",
    body: "The tile lands in the lowest open slot of the selected lane. Build connected groups without choking the reactor grid.",
    tip: "Tip: Swipe down on the board to drop quickly into the lane under your finger.",
  },
  {
    title: "3. Fuse matching numbers",
    body: "Equal numbers fuse when they touch vertically or horizontally. Connected groups merge in one burst.",
    tip: "Example: any connected pair of 2s becomes 4. Push toward the 4096 target.",
  },
  {
    title: "4. Charge the reactor",
    body: "Merges fill Reactor Energy. When full, the active tile gains a power like Pulse, Blast, or +2 Sec.",
    tip: "Tip: Use power tiles to keep chains alive during the final time bonus window.",
  },
];

export function HowToPlaySheet({ visible, onClose }: HowToPlaySheetProps) {
  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      <Pressable accessible={false} onPress={onClose} style={styles.backdrop} />
      <View style={styles.sheet}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>Guide</Text>
            <Text style={styles.title}>How to Play</Text>
            <Text style={styles.subtitle}>Aim, drop, and watch the landing cell. The board teaches the move.</Text>
          </View>
          <VaultButton accessibilityLabel="Close help" label="Close" onPress={onClose} compact style={styles.closeButton} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {sections.map((section) => (
            <View key={section.title} style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionBody}>{section.body}</Text>
              <Text style={styles.sectionTip}>{section.tip}</Text>
            </View>
          ))}
          <View style={styles.proTipCard}>
            <Text style={styles.proTipTitle}>Pro tip</Text>
            <Text style={styles.proTipBody}>
              The best move is usually the one that creates a connected group now and leaves a landing lane for the next tile.
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5, 4, 4, 0.66)",
  },
  sheet: {
    maxHeight: "78%",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.26)",
    backgroundColor: "rgba(11, 9, 8, 0.98)",
    paddingTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.md,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.42,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -10 },
    elevation: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  headerText: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  eyebrow: {
    color: theme.colors.accentSoft,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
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
  },
  closeButton: {
    minWidth: 96,
  },
  content: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.md,
  },
  sectionCard: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.24)",
    backgroundColor: "rgba(42, 27, 18, 0.86)",
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
  },
  sectionBody: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    lineHeight: 21,
  },
  sectionTip: {
    color: theme.colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "700",
  },
  proTipCard: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.28)",
    backgroundColor: theme.colors.panelStrong,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  proTipTitle: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  proTipBody: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
});

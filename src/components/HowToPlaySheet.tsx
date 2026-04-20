import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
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
    title: "1. Pick a column",
    body: "Tap a column to line up the active number, then drop it into the lane that sets up your next merge.",
    tip: "Tip: Use the outside columns as temporary storage when the center is getting crowded.",
  },
  {
    title: "2. Match and merge",
    body: "When matching numbers touch after a drop, they merge into a higher value. A good placement can trigger another merge right after it.",
    tip: "Tip: Stack equal values vertically so one drop can start a longer chain reaction.",
  },
  {
    title: "3. Watch the next queue",
    body: "The queue tells you which numbers are coming next, so each turn should set up both the current merge and the turn after it.",
    tip: "Tip: Watch the next queue and avoid spending your only open lane on a weak merge if a better combo is one move away.",
  },
  {
    title: "4. Avoid topping out",
    body: "The run ends when you can no longer place a new block safely. Keep the board breathing so you always have space for awkward numbers.",
    tip: "Tip: Clear height before chasing a big combo if one column is close to the top.",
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
            <Text style={styles.subtitle}>A quick rules refresher before your next run.</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close help" onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Close</Text>
          </Pressable>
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
              Bigger scores come from preserving shape, not from forcing every merge immediately. Build stable stacks, then cash in the chain.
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
    backgroundColor: "rgba(10, 8, 9, 0.58)",
  },
  sheet: {
    maxHeight: "78%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255, 220, 172, 0.14)",
    backgroundColor: "#261f1e",
    paddingTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -6 },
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
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  closeButtonText: {
    color: theme.colors.textOnAccent,
    fontSize: 13,
    fontWeight: "800",
  },
  content: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.md,
  },
  sectionCard: {
    borderRadius: theme.radius.lg,
    backgroundColor: "rgba(255,255,255,0.05)",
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
    color: theme.colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "700",
  },
  proTipCard: {
    borderRadius: theme.radius.lg,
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

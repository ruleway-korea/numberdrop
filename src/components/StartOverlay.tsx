import { Image, StyleSheet, Text, View } from "react-native";
import { VaultButton } from "@/components/ui/VaultButton";
import { VaultPanel } from "@/components/ui/VaultPanel";
import { theme } from "@/constants/theme";

export type StartOverlayProps = {
  onStart: () => void;
};

export function StartOverlay({ onStart }: StartOverlayProps) {
  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      <VaultPanel style={styles.card}>
        <Image source={require("../../assets/images/numberdrop-logo.png")} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Digitfall 4096</Text>
        <Text style={styles.text}>Choose a lane, swipe down, and fuse connected numbers before the reactor timer burns out.</Text>
        <VaultButton
          accessibilityRole="button"
          accessibilityLabel="Start game"
          label="Start"
          onPress={onStart}
          style={styles.button}
          textStyle={styles.buttonText}
        />
      </VaultPanel>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 340,
    borderColor: "rgba(127, 231, 255, 0.34)",
    backgroundColor: "rgba(2, 17, 25, 0.94)",
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
    alignItems: "center",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 28,
    elevation: 20,
  },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 24,
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "900",
    textAlign: "center",
  },
  text: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  button: {
    alignSelf: "stretch",
  },
  buttonText: {
    textTransform: "none",
    letterSpacing: 0,
  },
});

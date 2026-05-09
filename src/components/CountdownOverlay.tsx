import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

export type CountdownOverlayProps = {
  cue: "3" | "2" | "1" | "GO";
};

export function CountdownOverlay({ cue }: CountdownOverlayProps) {
  return (
    <View pointerEvents="auto" style={styles.overlay}>
      <Text style={[styles.cue, cue === "GO" ? styles.cueGo : null]}>{cue}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(3, 3, 5, 0.58)",
  },
  cue: {
    color: theme.colors.textPrimary,
    fontSize: 92,
    lineHeight: 104,
    fontWeight: "900",
    textShadowColor: "rgba(255, 184, 67, 0.86)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 22,
    fontVariant: ["tabular-nums"],
  },
  cueGo: {
    color: theme.colors.accent,
    fontSize: 78,
  },
});

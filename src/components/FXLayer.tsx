import { StyleSheet, View } from "react-native";

export function FXLayer() {
  return <View pointerEvents="none" style={styles.layer} testID="fx-layer" />;
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
  },
});

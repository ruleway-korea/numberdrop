import { SafeAreaProvider } from "react-native-safe-area-context";
import { GameScreen } from "@/components/GameScreen";

const initialWindowMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <GameScreen />
    </SafeAreaProvider>
  );
}

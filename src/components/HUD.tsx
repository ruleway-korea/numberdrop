import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { REACTOR_ENERGY_MAX } from "@/engine/constants";
import type { PowerTileKind } from "@/engine/types";
import { theme } from "@/constants/theme";
import { getTilePalette } from "@/constants/tiles";

type HUDProps = {
  score: number;
  bestScore: number;
  currentBlock: number | null;
  currentPowerTile: PowerTileKind | null;
  nextQueue: number[];
  reactorEnergy: number;
  bestTile: number;
  compact?: boolean;
  onOpenHelp: () => void;
  onRestart: () => void;
};

function StatCard({ label, value, tone = "neutral" }: { label: string; value: number; tone?: "neutral" | "hot" }) {
  return (
    <View style={[styles.statCard, tone === "hot" ? styles.statCardHot : null]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function getPowerLabel(powerTile: PowerTileKind | null) {
  if (powerTile === "pulse") {
    return "Pulse";
  }

  if (powerTile === "blast") {
    return "Blast";
  }

  if (powerTile === "time") {
    return "+2 Sec";
  }

  return null;
}

function MiniTile({
  value,
  label,
  powerTile,
  compact = false,
}: {
  value: number | null;
  label: string;
  powerTile?: PowerTileKind | null;
  compact?: boolean;
}) {
  const palette = getTilePalette(value);
  const powerLabel = getPowerLabel(powerTile ?? null);

  return (
    <View style={[styles.tileWrap, compact ? styles.tileWrapCompact : null]}>
      <Text style={styles.statLabel}>{label}</Text>
      <View
        style={[
          styles.miniTile,
          compact ? styles.miniTileCompact : null,
          palette ? { backgroundColor: palette.background } : null,
          powerLabel ? styles.powerMiniTile : null,
        ]}
      >
        <Text style={[styles.miniTileText, compact ? styles.miniTileTextCompact : null, palette ? { color: palette.text } : null]}>{value ?? "-"}</Text>
      </View>
      {powerLabel ? <Text style={styles.powerLabel}>{powerLabel}</Text> : null}
    </View>
  );
}

export function HUD({
  score,
  bestScore,
  currentBlock,
  currentPowerTile,
  nextQueue,
  reactorEnergy,
  bestTile,
  compact = false,
  onOpenHelp,
  onRestart,
}: HUDProps) {
  const reactorPercent = `${Math.min(100, Math.round((reactorEnergy / REACTOR_ENERGY_MAX) * 100))}%` as `${number}%`;

  return (
    <View style={[styles.container, compact ? styles.containerCompact : null]}>
      <View style={styles.headerRow}>
        <View style={styles.brandWrap}>
          <Image
            source={require("../../assets/images/numberdrop-logo.png")}
            style={[styles.logo, compact ? styles.logoCompact : null]}
            resizeMode="contain"
          />
          <View style={styles.titleWrap}>
            <Text style={[styles.title, compact ? styles.titleCompact : null]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}>
              Digitfall 4096
            </Text>
            {compact ? null : (
              <Text style={styles.subtitle} numberOfLines={1}>
                Arcade Reactor
              </Text>
            )}
          </View>
        </View>
        <View style={styles.actionRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Restart"
            onPress={onRestart}
            style={[styles.iconButton, compact ? styles.iconButtonCompact : null]}
          >
            <Text style={[styles.iconButtonText, compact ? styles.iconButtonTextCompact : null]}>R</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Help"
            onPress={onOpenHelp}
            style={[styles.iconButton, compact ? styles.iconButtonCompact : null]}
          >
            <Text style={[styles.iconButtonText, compact ? styles.iconButtonTextCompact : null]}>?</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.dashboardRow}>
        <View style={[styles.scorePlate, compact ? styles.scorePlateCompact : null]}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {score}
          </Text>
        </View>
        <View style={styles.sideStats}>
          <StatCard label="Best" value={bestScore} />
          <StatCard label="Tile" value={bestTile} tone={bestTile >= 2048 ? "hot" : "neutral"} />
        </View>
        <MiniTile label="Active" value={currentBlock} powerTile={currentPowerTile} compact={compact} />
      </View>
      <View style={[styles.reactorRow, compact ? styles.reactorRowCompact : null]}>
        <View style={styles.reactorInfo}>
          <Text style={styles.statLabel}>Reactor</Text>
          <Text style={styles.reactorValue}>{`${reactorEnergy}/${REACTOR_ENERGY_MAX}`}</Text>
        </View>
        <View style={styles.reactorTrack}>
          <View style={[styles.reactorFill, { width: reactorPercent }]} />
        </View>
        <View style={styles.targetBadge}>
          <Text style={styles.targetLabel}>4096</Text>
        </View>
      </View>
      <View style={[styles.queuePanel, compact ? styles.queuePanelCompact : null]}>
        <Text style={styles.statLabel}>Next</Text>
        <View style={styles.queueChips}>
          {nextQueue.map((value, index) => (
            <View key={`${value}-${index}`} style={styles.queueChip}>
              <Text style={styles.queueValue}>{value}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.32)",
    backgroundColor: "rgba(42, 27, 18, 0.88)",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    shadowColor: theme.colors.shadow,
    shadowOpacity: 0.58,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 30,
    elevation: 18,
  },
  containerCompact: {
    borderRadius: 16,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.sm,
  },
  titleWrap: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  brandWrap: {
    flex: 1,
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    minWidth: 0,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
  },
  logoCompact: {
    width: 32,
    height: 32,
    borderRadius: 10,
  },
  title: {
    color: theme.colors.textPrimary,
    flexShrink: 1,
    fontSize: 21,
    lineHeight: 24,
    fontWeight: "900",
  },
  titleCompact: {
    fontSize: 18,
    lineHeight: 21,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 9,
    lineHeight: 11,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.42)",
    backgroundColor: "rgba(9, 7, 6, 0.84)",
    shadowColor: theme.colors.accentCool,
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    elevation: 5,
  },
  iconButtonCompact: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  iconButtonText: {
    color: theme.colors.accentCool,
    fontSize: 17,
    lineHeight: 18,
    fontWeight: "900",
  },
  iconButtonTextCompact: {
    fontSize: 14,
    lineHeight: 16,
  },
  dashboardRow: {
    flexDirection: "row",
    gap: theme.spacing.xs,
    alignItems: "stretch",
  },
  scorePlate: {
    flex: 1.45,
    minWidth: 0,
    justifyContent: "center",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.44)",
    backgroundColor: "rgba(67, 38, 19, 0.82)",
    paddingHorizontal: theme.spacing.md,
    minHeight: 60,
    shadowColor: theme.colors.accentStrong,
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 14,
    elevation: 8,
  },
  scorePlateCompact: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: theme.spacing.sm,
  },
  scoreLabel: {
    color: theme.colors.accent,
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  scoreValue: {
    color: theme.colors.textPrimary,
    flexShrink: 1,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  sideStats: {
    flex: 1,
    minWidth: 0,
    gap: theme.spacing.xs,
  },
  reactorRow: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.18)",
    backgroundColor: "rgba(18, 12, 9, 0.72)",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  reactorRowCompact: {
    minHeight: 30,
    paddingVertical: 2,
  },
  reactorInfo: {
    width: 66,
  },
  reactorValue: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: "900",
  },
  reactorTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.16)",
    backgroundColor: "rgba(8, 7, 6, 0.82)",
  },
  reactorFill: {
    height: "100%",
    borderRadius: 5,
    backgroundColor: theme.colors.accentCool,
    shadowColor: theme.colors.accentCool,
    shadowOpacity: 0.58,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
  },
  targetBadge: {
    minWidth: 52,
    minHeight: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "rgba(67, 38, 19, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(255, 159, 46, 0.48)",
  },
  targetLabel: {
    color: theme.colors.accentStrong,
    fontSize: 12,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.18)",
    backgroundColor: "rgba(31, 21, 16, 0.74)",
    borderRadius: 12,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    minHeight: 27,
    justifyContent: "center",
  },
  statCardHot: {
    borderColor: "rgba(255, 159, 46, 0.48)",
    backgroundColor: "rgba(255, 159, 46, 0.14)",
  },
  statLabel: {
    color: theme.colors.textMuted,
    fontSize: 8,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  statValue: {
    color: theme.colors.accentSoft,
    fontSize: 13,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  queuePanel: {
    minHeight: 30,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.16)",
    backgroundColor: "rgba(18, 12, 9, 0.7)",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.sm,
  },
  queuePanelCompact: {
    minHeight: 26,
    paddingVertical: 2,
  },
  queueChips: {
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  queueChip: {
    minWidth: 24,
    minHeight: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.58)",
    backgroundColor: "rgba(242, 184, 75, 0.9)",
    shadowColor: theme.colors.accentStrong,
    shadowOpacity: 0.22,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 4,
  },
  queueValue: {
    color: theme.colors.textOnAccent,
    fontSize: 12,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  actionRow: {
    flexDirection: "row",
    flexShrink: 0,
    gap: theme.spacing.xs,
  },
  tileWrap: {
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.18)",
    backgroundColor: "rgba(31, 21, 16, 0.74)",
    borderRadius: 18,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 70,
  },
  tileWrapCompact: {
    minWidth: 58,
    borderRadius: 14,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  miniTile: {
    minWidth: 32,
    minHeight: 32,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginTop: theme.spacing.xs,
    backgroundColor: theme.colors.emptyTile,
    borderWidth: 1,
    borderColor: "rgba(255, 214, 129, 0.18)",
  },
  miniTileCompact: {
    minWidth: 28,
    minHeight: 28,
    borderRadius: 9,
  },
  powerMiniTile: {
    borderWidth: 2,
    borderColor: theme.colors.accentCool,
    shadowColor: theme.colors.accentCool,
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
  },
  powerLabel: {
    color: theme.colors.accentCool,
    fontSize: 9,
    lineHeight: 11,
    fontWeight: "900",
    marginTop: 2,
    textTransform: "uppercase",
  },
  miniTileText: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  miniTileTextCompact: {
    fontSize: 14,
  },
});

import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const GREEN = "#0B7A66";

export const styles = StyleSheet.create({
  card: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    padding: 14,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  numberBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F1EA",
  },
  number: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 16,
    color: THEME.colors.text,
  },
  info: {
    flex: 1,
    alignItems: "flex-end",
    gap: 6,
  },
  nameRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  name: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    color: THEME.colors.text,
  },
  metaRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  meta: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: THEME.colors.textSecondary,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  offlineRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 3,
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
  },
  makkiBadge: { backgroundColor: "#F3E7D4" },
  makkiText: { color: "#9A6B2F" },
  greenBadge: { backgroundColor: "#D8F3EA" },
  greenText: { color: GREEN },
});

import { THEME } from "../../constants/theme";
import type { RequestStatus } from "../../constants/circles";

// ألوان كل حالة طلب (بنستخدمها بالإحصائيات والبطاقات)
export const REQUEST_TONES: Record<
  RequestStatus,
  { bg: string; border: string; color: string }
> = {
  pending: { bg: "#F5E6C4", border: "#EBD6A0", color: "#8A5A24" },
  accepted: { bg: "#DCEFE8", border: "#BFE0D3", color: THEME.colors.primary },
  rejected: { bg: "#FCE9E9", border: "#F3CFCF", color: "#B3261E" },
};
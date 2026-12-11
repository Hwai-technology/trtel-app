import type { Circle, CircleRequest } from "@/constants/circles";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { normalizeArabic } from "@/utils/arabic";

export type AdminTab = "circles" | "teachers" | "requests";
export type CircleStateFilter = "all" | "active" | "paused" | "full";

export const ADMIN_TAB_KEYS: { labelKey: TranslationKey; value: AdminTab }[] = [
  { labelKey: "admin.tabCircles", value: "circles" },
  { labelKey: "admin.tabTeachers", value: "teachers" },
  { labelKey: "admin.tabRequests", value: "requests" },
];

export type TeacherSummary = {
  name: string;
  role: string;
  experience: string;
  circles: Circle[];
  activeCount: number;
  totalStudents: number;
  totalCapacity: number;
};

export function isCircleActive(
  circle: Circle,
  overrides: Record<string, boolean>,
) {
  return overrides[circle.id] ?? circle.isActive ?? true;
}

export function computeAdminStats(
  circles: Circle[],
  requests: CircleRequest[],
  overrides: Record<string, boolean>,
) {
  const totalCircles = circles.length;
  const activeCircles = circles.filter((c) =>
    isCircleActive(c, overrides),
  ).length;
  const pausedCircles = totalCircles - activeCircles;
  const totalStudents = circles.reduce(
    (sum, c) => sum + (c.enrolledStudents ?? 0),
    0,
  );
  const totalCapacity = circles.reduce((sum, c) => sum + c.maxStudents, 0);
  const uniqueTeachers = new Set(circles.map((c) => c.teacherName)).size;
  const pendingRequests = requests.filter((r) => r.status === "pending").length;

  return {
    totalCircles,
    activeCircles,
    pausedCircles,
    totalStudents,
    totalCapacity,
    occupancyPercent:
      totalCapacity > 0
        ? Math.round((totalStudents / totalCapacity) * 100)
        : 0,
    uniqueTeachers,
    pendingRequests,
  };
}

export function filterAdminCircles(
  circles: Circle[],
  circleFilter: CircleStateFilter,
  query: string,
  overrides: Record<string, boolean>,
) {
  const needle = normalizeArabic(query.trim());
  return circles.filter((c) => {
    const active = isCircleActive(c, overrides);
    const enrolled = c.enrolledStudents ?? 0;
    const isFull = enrolled >= c.maxStudents;

    if (circleFilter === "active" && !active) return false;
    if (circleFilter === "paused" && active) return false;
    if (circleFilter === "full" && !isFull) return false;
    if (!needle) return true;
    return normalizeArabic(
      `${c.id} ${c.title} ${c.teacherName} ${c.category}`,
    ).includes(needle);
  });
}

export function groupAdminTeachers(
  circles: Circle[],
  query: string,
  overrides: Record<string, boolean>,
): TeacherSummary[] {
  const needle = normalizeArabic(query.trim());
  const map = new Map<string, TeacherSummary>();

  for (const c of circles) {
    const active = isCircleActive(c, overrides) ? 1 : 0;
    const enrolled = c.enrolledStudents ?? 0;
    const existing = map.get(c.teacherName);

    if (existing) {
      existing.circles.push(c);
      existing.activeCount += active;
      existing.totalStudents += enrolled;
      existing.totalCapacity += c.maxStudents;
    } else {
      map.set(c.teacherName, {
        name: c.teacherName,
        role: c.teacherRole,
        experience: c.teacherExperience,
        circles: [c],
        activeCount: active,
        totalStudents: enrolled,
        totalCapacity: c.maxStudents,
      });
    }
  }

  const list = Array.from(map.values());
  if (!needle) return list;
  return list.filter((t) =>
    normalizeArabic(`${t.name} ${t.role}`).includes(needle),
  );
}

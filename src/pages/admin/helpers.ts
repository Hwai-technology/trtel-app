import { CIRCLES, type Circle, type CircleRequest } from "@/constants/circles";
import { normalizeArabic } from "@/utils/arabic";

export type AdminTab = "circles" | "teachers" | "requests";
export type CircleStateFilter = "all" | "active" | "paused" | "full";

export const ADMIN_TABS = [
  { label: "الحلقات", value: "circles" },
  { label: "المعلمون", value: "teachers" },
  { label: "الطلبات", value: "requests" },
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
  requests: CircleRequest[],
  overrides: Record<string, boolean>,
) {
  const totalCircles = CIRCLES.length;
  const activeCircles = CIRCLES.filter((c) =>
    isCircleActive(c, overrides),
  ).length;
  const pausedCircles = totalCircles - activeCircles;
  const totalStudents = CIRCLES.reduce(
    (sum, c) => sum + (c.enrolledStudents ?? 0),
    0,
  );
  const totalCapacity = CIRCLES.reduce((sum, c) => sum + c.maxStudents, 0);
  const uniqueTeachers = new Set(CIRCLES.map((c) => c.teacherName)).size;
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
  circleFilter: CircleStateFilter,
  query: string,
  overrides: Record<string, boolean>,
) {
  const needle = normalizeArabic(query.trim());
  return CIRCLES.filter((c) => {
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
  query: string,
  overrides: Record<string, boolean>,
): TeacherSummary[] {
  const needle = normalizeArabic(query.trim());
  const map = new Map<string, TeacherSummary>();

  for (const c of CIRCLES) {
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

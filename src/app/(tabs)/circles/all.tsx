import { router, type Href } from "expo-router";

import { CIRCLES } from "@/constants/circles";
import RouteStub from "@/components/azkar/RouteStub";

export default function AllCirclesScreen() {
  return (
    <RouteStub
      title="كل الحلقات"
      subtitle="حلقات المقرأة"
      info="شاشة مؤقتة: قائمة كل الحلقات."
      links={CIRCLES.map((circle) => ({
        label: circle.title,
        href: `/circles/${circle.id}`,
      }))}
    />
  );
}
import { useTranslation } from "@/context/SettingsContext";
import AdminUsersPage from "@/pages/admin/AdminUsersPage";

export default function AdminTeachersScreen() {
  const { t } = useTranslation();
  return (
    <AdminUsersPage
      role="teacher"
      title={t("admin.teachersPage")}
      subtitle={t("admin.teachersSub")}
    />
  );
}

import { useTranslation } from "@/context/SettingsContext";
import AdminUsersPage from "@/pages/admin/AdminUsersPage";

export default function AdminStudentsScreen() {
  const { t } = useTranslation();
  return (
    <AdminUsersPage
      role="student"
      title={t("admin.studentsPage")}
      subtitle={t("admin.studentsSub")}
    />
  );
}

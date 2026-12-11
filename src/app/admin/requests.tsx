import { Image, ScrollView } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import AppBar from "@/shared/ui/AppBar";
import { THEME } from "@/constants/theme";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import { styles } from "@/features/admin/pages/admin/styles";
import { RequestsTab } from "@/features/admin/pages/admin/Tabs";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AdminRequestsScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t } = useTranslation();
  const { requests, updateRequestStatus } = useCircleRequests();

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("admin.requestsPage")}
        subtitle={t("admin.requestsSub")}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + THEME.spacing.xxxl },
        ]}
      >
        <RequestsTab
          requests={requests}
          onUpdateStatus={updateRequestStatus}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Search, UserCheck, UserX } from "lucide-react-native";

import AppBar from "@/components/ui/AppBar";
import AppInput from "@/components/ui/AppInput";
import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { UserRole } from "@/interfaces/auth/auth.interface";
import {
  fetchAdminUsersApi,
  toggleAdminUserActiveApi,
  type AdminUserRecord,
} from "@/services/api/adminApi";
import { normalizeArabic } from "@/utils/arabic";

import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AdminUsersPage({
  role,
  title,
  subtitle,
}: {
  role: Exclude<UserRole, "admin">;
  title: string;
  subtitle: string;
}) {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { token } = useAuth();
  const { t, formatDigits } = useTranslation();

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setUsers(await fetchAdminUsersApi(token, role));
    } finally {
      setLoading(false);
    }
  }, [role, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const needle = normalizeArabic(query.trim());
    if (!needle) return users;
    return users.filter((u) =>
      normalizeArabic(`${u.name} ${u.email}`).includes(needle),
    );
  }, [query, users]);

  const handleToggle = async (user: AdminUserRecord) => {
    if (!token) return;
    const updated = await toggleAdminUserActiveApi(
      token,
      user.id,
      !user.isActive,
    );
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={title}
        subtitle={`${subtitle} (${formatDigits(users.length)})`}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + THEME.spacing.xxxl },
        ]}
      >
        <AppInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("common.search")}
          icon={<Search size={18} color={THEME.colors.textSecondary} />}
        />

        {loading ? (
          <ActivityIndicator
            style={{ marginTop: 32 }}
            color={THEME.colors.primary}
          />
        ) : filtered.length === 0 ? (
          <Text style={styles.emptyText}>{t("admin.emptyUsers")}</Text>
        ) : (
          <View style={styles.section}>
            {filtered.map((u) => (
              <View
                key={u.id}
                style={[
                  styles.card,
                  {
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    justifyContent: "space-between",
                  },
                ]}
              >
                <View style={{ flex: 1, alignItems: "flex-end", gap: 3 }}>
                  <Text style={styles.cardTitle}>{u.name}</Text>
                  <Text style={styles.cardSub}>{u.email}</Text>
                </View>

                <Pressable
                  onPress={() => void handleToggle(u)}
                  style={{
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    gap: 5,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 99,
                    backgroundColor: u.isActive ? "#E3F2ED" : "#FDECEC",
                  }}
                >
                  {u.isActive ? (
                    <UserCheck size={14} color={THEME.colors.primary} />
                  ) : (
                    <UserX size={14} color="#C0392B" />
                  )}
                  <Text
                    style={{
                      fontFamily: THEME.typography.fontFamily.bold,
                      fontSize: 11,
                      color: u.isActive ? THEME.colors.primary : "#C0392B",
                    }}
                  >
                    {u.isActive ? t("admin.active") : t("admin.disabled")}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

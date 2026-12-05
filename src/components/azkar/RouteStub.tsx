import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import type { ReactNode } from "react"; // ← بالـ imports
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { ChevronLeft } from "lucide-react-native";

import { THEME } from "../../constants/theme";
import AppBar from "../ui/AppBar";

const TAB_BAR_HEIGHT = 64;

export type StubLink = {
  label: string;
  href: string;
  // push: صفحة فوق الحالية | dismissTo: ارجعي لصفحة موجودة بالمكدّس
  mode?: "push" | "dismissTo";
};

type RouteStubProps = {
  title: string;
  subtitle?: string;
  info?: string;
  links?: StubLink[];
  onBack?: () => void;
  children?: ReactNode;
};

export default function RouteStub({
  title,
  subtitle,
  info,
  links = [],
  onBack,
  children,
}: RouteStubProps) {
  const insets = useSafeAreaInsets();

  const go = (link: StubLink) => {
    const href = link.href as Href;
    if (link.mode === "dismissTo") router.dismissTo(href);
    else router.push(href);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={title}
        subtitle={subtitle}
        onBack={onBack ?? (() => router.back())}
        logo={
          <Image
            source={require("../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 },
        ]}
      >
        {info ? (
          <View style={styles.info}>
            <Text style={styles.infoText}>{info}</Text>
          </View>
        ) : null}
        {children}

        {links.map((link) => (
          <Pressable
            key={link.label}
            style={styles.link}
            onPress={() => go(link)}
          >
            <Text style={styles.linkText}>{link.label}</Text>
            <ChevronLeft size={18} color={THEME.colors.textSecondary} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 10,
  },
  info: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F0EADA",
  },
  infoText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    lineHeight: 22,
    color: THEME.colors.text,
    textAlign: "right",
  },
  link: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  linkText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
});

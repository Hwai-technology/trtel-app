import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import {
  ArrowLeftRight,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Clock,
  GraduationCap,
  Hourglass,
  Sparkle,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  daysLabel,
  durationLabel,
  getCircle,
  nextMeeting,
  timeRangeShort,
} from "@/constants/circles";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import AppBar from "@/components/ui/AppBar";
import RouteStub from "@/components/azkar/RouteStub";
import DetailsCard from "@/components/circles/DetailsCard";
import ReferenceBar from "@/components/circles/ReferenceBar";
import MeetingCard from "@/components/circles/MeetingCard";
import MiniStat from "@/components/circles/MiniStat";

const GRAY = "#8A8F8C";
const ICON_COLOR = "#2F6F5C";
const GOLD = "#C9A24D";

import { styles } from "./styles";

export default function JoinedCircleScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getStatus } = useCircleRequests();

  const circle = getCircle(id);

  if (!circle) return <RouteStub title="الحلقة غير موجودة" />;

  // الشاشة هاي للحلقات اللي المستخدم منضم لها بس
  if (getStatus(circle) !== "accepted") {
    return (
      <RouteStub
        title="غير منضم لهذه الحلقة"
        info="هاي الصفحة للحلقات اللي انضممت لها فقط."
        links={[{ label: "عرض تفاصيل الحلقة", href: `/circle-details/${circle.id}` }]}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="تفاصيل الحلقة"
        onBack={() => router.back()}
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
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
      >
        {/* ١) الشارات والعنوان والرقم */}
        <DetailsCard>
          <View style={styles.chipsRow}>
            <View style={styles.categoryChip}>
              <BookOpen size={14} color="#8A5A24" />
              <Text style={styles.categoryText}>{circle.category}</Text>
            </View>

            <View style={styles.joinedChip}>
              <BadgeCheck size={14} color={THEME.colors.primary} />
              <Text style={styles.joinedText}>منضم للحلقة</Text>
            </View>
          </View>

          <Text style={styles.title}>{circle.title}</Text>

          <ReferenceBar label="معرّف الحلقة:" value={circle.id} />
        </DetailsCard>

        {/* ٢) رابط اللقاء */}
        <MeetingCard
          platform={circle.meetingPlatform}
          url={circle.meetingUrl}
          next={nextMeeting(circle)}
        />

        {/* ٣) مواعيد انعقاد الحلقة */}
        <DetailsCard
          icon={<CalendarDays size={18} color={ICON_COLOR} />}
          title="مواعيد انعقاد الحلقة"
        >
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <MiniStat
                icon={<CalendarDays size={14} color={GRAY} />}
                label="الأيام"
                value={daysLabel(circle)}
              />
              <MiniStat
                icon={<Clock size={14} color={GRAY} />}
                label="التوقيت"
                value={timeRangeShort(circle)}
              />
            </View>

            <View style={styles.gridRow}>
              <MiniStat
                icon={<Hourglass size={14} color={GRAY} />}
                label="مدة اللقاء"
                value={durationLabel(circle.durationMinutes)}
              />
              <MiniStat
                icon={<ArrowLeftRight size={14} color={GRAY} />}
                label="نمط الجلسة"
                value={circle.sessionMode}
                valueColor={THEME.colors.primary}
              />
            </View>
          </View>
        </DetailsCard>

        {/* ٤) معلّم الحلقة */}
        <DetailsCard
          icon={<GraduationCap size={18} color={ICON_COLOR} />}
          title="معلّم الحلقة"
        >
          <View style={styles.teacherBox}>
            <View style={styles.teacherNameRow}>
              <Text style={styles.teacherName}>
                {`${circle.teacherRole} ${circle.teacherName}`}
              </Text>
              <BadgeCheck size={18} color={THEME.colors.primary} />
            </View>

            <Text style={styles.teacherBio}>{circle.teacherBio}</Text>

            <View style={styles.experienceRow}>
              <Award size={14} color={GRAY} />
              <Text style={styles.experienceText}>{circle.teacherExperience}</Text>
            </View>
          </View>
        </DetailsCard>

        {/* ٥) نبذة عن الحلقة */}
        <DetailsCard icon={<BookOpen size={18} color={ICON_COLOR} />} title="نبذة عن الحلقة">
          <Text style={styles.description}>{circle.description}</Text>

          <View style={styles.divider} />

          <View style={styles.tags}>
            {circle.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}

            <View style={styles.tag}>
              <Text style={styles.tagText}>{`أقصى حد: ${circle.maxStudents} طالباً`}</Text>
            </View>
          </View>
        </DetailsCard>

        {/* ٦) الآية بالآخر */}
        <View style={styles.verse}>
          <View style={styles.verseRow}>
            <Sparkle size={14} color={GOLD} fill={GOLD} />
            <Text style={styles.verseText}>«وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا»</Text>
            <Sparkle size={14} color={GOLD} fill={GOLD} />
          </View>

          <Text style={styles.verseSource}>سورة المزمل · الآية 4</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

(() => {
  const STORAGE_KEY = "tarteel_web_lang";

  const I18N = {
    ar: {
      dir: "rtl",
      langLabel: "English",
      "brand.name": "ترتيل",
      "brand.tagline": "رفيقك للقرآن والأذكار والمقرأة",
      "nav.home": "الرئيسية",
      "nav.about": "من نحن",
      "nav.download": "تحميل التطبيق",
      "hero.badge": "الإصدار الرسمي الموقّع للأندرويد متاح الآن",
      "hero.title1": "تطبيق ",
      "hero.titleHighlight": "ترتيل",
      "hero.title2": " للقرآن الكريم، الأذكار، وحلقات التحفيظ",
      "hero.desc": "تجربة روحانية هادئة وعصرية تجمع المصحف بالرسم العثماني، التفسير الميسّر، الأذكار اليومية، المسبحة الإلكترونية، وحلقات المقرأة التفاعلية في تطبيق واحد متكامل.",
      "hero.ctaDownload": "تحميل APK موقّع مباشر",
      "hero.ctaFeatures": "اكتشف المميزات",
      "hero.stat1Val": "114 سورة",
      "hero.stat1Lbl": "مصحف بالرسم العثماني وتفسير ميسّر",
      "hero.stat2Val": "مقرأة مباشرة",
      "hero.stat2Lbl": "حلقات تحفيظ وتسميع مع المعلمين",
      "hero.stat3Val": "خصوصية تامة",
      "hero.stat3Lbl": "بدون إعلانات ومزامنة آمنة",
      "features.tag": "مزايا التطبيق",
      "features.title": "كل ما يحتاجه المسلم في يومه بتصميم هادئ ومريح",
      "features.subtitle": "صُمّم ترتيل ليكون سريعاً، منظماً، وخالياً من التشتيت، مع دعم كامل للغة العربية والإنجليزية.",
      "f1.title": "المصحف الشريف بالرسم العثماني",
      "f1.desc": "قراءة مريحة بخط حفص العثماني الأصيل، تحكم كامل بحجم الخط، التفسير الميسّر لكل آية، ومتابعة القراءة من آخر موضع تلقائياً.",
      "f2.title": "المكتبة الشخصية والعلامات",
      "f2.desc": "احفظ العلامات المرجعية، والآيات المفضلة، ودوّن خواطرك وتدبّراتك الشخصية على الآيات مع حفظ آمن ومزامنة سحابية.",
      "f3.title": "الأذكار والأدعية والمسبحة",
      "f3.desc": "أذكار الصباح والمساء مصنّفة مع متابعة الإنجاز اليومي، إمكانية إضافة أذكارك الخاصة، ومسبحة إلكترونية تفاعلية.",
      "f4.title": "المقرأة وحلقات التحفيظ المباشرة",
      "f4.desc": "استكشف حلقات التحفيظ والتجويد، قدّم طلب الانضمام، وتابع دورك المباشر في جلسات التسميع مع المعلم لحظياً.",
      "f5.title": "مواقيت الصلاة والتنبيهات",
      "f5.desc": "حساب دقيق لمواقيت الصلاة حسب موقعك الجغرافي مع تنبيهات منظمة للصلوات والأذكار اليومية.",
      "f6.title": "الأسئلة المعرفية والتذكيرات",
      "f6.desc": "تحديات معرفية قرآنية وإيمانية يومية وتذكيرات لطيفة تعينك على المداومة والارتباط بكتاب الله.",
      "screens.tag": "من داخل التطبيق",
      "screens.title": "نظرة على واجهات تطبيق ترتيل",
      "screens.subtitle": "ألوان هادئة مستوحاة من المصاحف التراثية لراحة العين أثناء القراءة الطويلة.",
      "sc.quran": "قسم القرآن الكريم",
      "sc.mushaf": "صفحات المصحف",
      "sc.azkar": "الأذكار اليومية",
      "sc.tasbeeh": "المسبحة الإلكترونية",
      "sc.maqraa": "حلقات المقرأة",
      "sc.dua": "الأدعية المختارة",
      "dl.tag": "التحميل الرسمي",
      "dl.title": "احصل على تطبيق ترتيل الآن",
      "dl.subtitle": "يمكنك تحميل نسخة Android APK الموقّعة مباشرة من الموقع، بينما نجهّز الإطلاق الرسمي على متجري أبل وجوجل بلاي.",
      "dl.apkTitle": "Android APK مباشر",
      "dl.apkBadge": "موقّع ومتاح الآن",
      "dl.apkDesc": "حزمة رسمية موقّعة رقمياً من الموقع ومحدّثة تلقائياً مع كل إصدار جديد على الفرع الرئيسي.",
      "dl.apkBtn": "تنزيل APK الموقّع الآن",
      "dl.appleTitle": "App Store",
      "dl.appleDesc": "نسخة iOS لهواتف iPhone و iPad في مراحل المراجعة والتجهيز النهائي للنشر على متجر أبل.",
      "dl.googleTitle": "Google Play",
      "dl.googleDesc": "النشر الرسمي على متجر جوجل بلاي قادم قريباً لتسهيل التحديثات التلقائية لجميع المستخدمين.",
      "dl.comingSoon": "قريباً",
      "dl.comingSoonBtn": "قريباً على المتجر",
      "meta.version": "الإصدار الحالي",
      "meta.size": "حجم الملف",
      "meta.updated": "تاريخ البناء",
      "meta.signed": "التوقيع الرقمي",
      "meta.sha": "بصمة التحقق SHA-256",
      "steps.tag": "دليل التثبيت",
      "steps.title": "كيف تثبّت ملف APK على هاتفك الأندرويد؟",
      "s1.title": "تنزيل الحزمة الموقّعة",
      "s1.desc": "اضغط على زر «تنزيل APK الموقّع الآن» لتحميل أحدث نسخة رسمية مباشرة من الموقع.",
      "s2.title": "السماح بالتثبيت",
      "s2.desc": "عند فتح الملف، اسمح للمتصفح بتثبيت التطبيقات من هذا المصدر إذا طلب نظام أندرويد ذلك.",
      "s3.title": "ابدأ رحلتك مع ترتيل",
      "s3.desc": "افتح التطبيق واستمتع بالمصحف، الأذكار، والمقرأة مباشرة مع تحديثات مستمرة.",
      "about.tag": "من نحن",
      "about.title": "رسالتنا في بناء تطبيق ترتيل",
      "about.subtitle": "نسعى لتقديم تجربة رقمية إسلامية متقنة تجمع جمال التصميم، سرعة الأداء، واحترام خصوصية المستخدم.",
      "about.c1Title": "لماذا ترتيل؟",
      "about.c1Desc": "وُلد تطبيق ترتيل لسد الحاجة إلى تطبيق قرآني هادئ يجمع القراءة اليومية، الأذكار، وحلقات التحفيظ المباشرة في بيئة واحدة نظيفة وخالية تماماً من الإعلانات المزعجة.",
      "about.c2Title": "الخصوصية والأمان أولاً",
      "about.c2Desc": "نلتزم بحماية بيانات المستخدمين عبر اتصالات مشفّرة بالكامل وتطبيق مبادئ الأمان الحديثة دون تتبع تجاري أو بيع للبيانات.",
      "about.c3Title": "تطوير مستمر من Orivex Technology",
      "about.c3Desc": "يُطوّر تطبيق ترتيل بعناية هندسية عالية ومعمارية نظيفة تتيح إضافة مزايا جديدة باستمرار وتوفير إصدارات موقّعة وموثّقة مباشرة للمستخدمين.",
      "footer.rights": "© 2026 تطبيق ترتيل — جميع الحقوق محفوظة لشركة Orivex Technology"
    },
    en: {
      dir: "ltr",
      langLabel: "العربية",
      "brand.name": "Tarteel",
      "brand.tagline": "Quran, Azkar & Maqraa Companion",
      "nav.home": "Home",
      "nav.about": "About Us",
      "nav.download": "Download",
      "hero.badge": "Official Signed Android Release Available Now",
      "hero.title1": "",
      "hero.titleHighlight": "Tarteel",
      "hero.title2": " — Your Modern Companion for Quran, Azkar & Maqraa",
      "hero.desc": "A calm, thoughtfully crafted Islamic app bringing together the Uthmanic Mushaf, Tafsir, daily Azkar, electronic Tasbeeh, and live Maqraa memorization circles in one unified experience.",
      "hero.ctaDownload": "Download Signed APK",
      "hero.ctaFeatures": "Explore Features",
      "hero.stat1Val": "114 Surahs",
      "hero.stat1Lbl": "Uthmanic script & clear Tafsir",
      "hero.stat2Val": "Live Maqraa",
      "hero.stat2Lbl": "Interactive memorization circles",
      "hero.stat3Val": "Privacy First",
      "hero.stat3Lbl": "Ad-free with secure cloud sync",
      "features.tag": "Core Features",
      "features.title": "Everything You Need Daily in a Serene Interface",
      "features.subtitle": "Designed to be fast, distraction-free, and accessible with full Arabic RTL and English support.",
      "f1.title": "Uthmanic Mushaf & Tafsir",
      "f1.desc": "Read comfortably with authentic Uthmanic Hafs typography, customizable font sizing, verse-by-verse Tafsir, and automatic reading resume.",
      "f2.title": "Personal Library & Notes",
      "f2.desc": "Save bookmarks, favorite verses, and personal reflections securely with seamless synchronization.",
      "f3.title": "Azkar, Dua & Tasbeeh",
      "f3.desc": "Morning and evening Azkar with daily progress tracking, custom user-defined dhikr, and an interactive Tasbeeh counter.",
      "f4.title": "Maqraa Live Quran Circles",
      "f4.desc": "Discover memorization circles, request enrollment, and join real-time recitation sessions with qualified teachers.",
      "f5.title": "Prayer Times & Alerts",
      "f5.desc": "Accurate location-based prayer schedules paired with gentle daily reminders for prayers and Azkar.",
      "f6.title": "Daily Knowledge & Reminders",
      "f6.desc": "Curated Quranic questions and beneficial reminders that encourage daily reflection and consistency.",
      "screens.tag": "Inside the App",
      "screens.title": "A Glimpse of Tarteel Interfaces",
      "screens.subtitle": "Warm parchment and deep emerald tones crafted for eye comfort during extended reading.",
      "sc.quran": "Quran Directory",
      "sc.mushaf": "Mushaf Reading",
      "sc.azkar": "Daily Azkar",
      "sc.tasbeeh": "Electronic Tasbeeh",
      "sc.maqraa": "Maqraa Circles",
      "sc.dua": "Curated Duas",
      "dl.tag": "Official Download",
      "dl.title": "Get Tarteel Today",
      "dl.subtitle": "Download the official signed Android APK directly from our website while App Store and Google Play listings are being finalized.",
      "dl.apkTitle": "Direct Android APK",
      "dl.apkBadge": "Signed & Available",
      "dl.apkDesc": "Digitally signed official release package automatically built and published with every update on main.",
      "dl.apkBtn": "Download Signed APK",
      "dl.appleTitle": "App Store",
      "dl.appleDesc": "iOS release for iPhone and iPad is currently in final review for Apple App Store availability.",
      "dl.googleTitle": "Google Play",
      "dl.googleDesc": "Official Google Play Store release is coming soon for automatic store-managed updates.",
      "dl.comingSoon": "Coming Soon",
      "dl.comingSoonBtn": "Coming Soon",
      "meta.version": "Latest Version",
      "meta.size": "File Size",
      "meta.updated": "Build Date",
      "meta.signed": "Signed By",
      "meta.sha": "SHA-256 Checksum",
      "steps.tag": "Installation Guide",
      "steps.title": "How to Install the Signed APK on Android",
      "s1.title": "Download the Package",
      "s1.desc": "Tap 'Download Signed APK' to fetch the latest verified release directly from trtel.orivex.eu.",
      "s2.title": "Allow Installation",
      "s2.desc": "Open the downloaded APK and grant permission to install apps from your browser if prompted.",
      "s3.title": "Start Using Tarteel",
      "s3.desc": "Launch Tarteel and enjoy the Mushaf, Azkar, and Maqraa circles right away.",
      "about.tag": "About Us",
      "about.title": "Our Mission Behind Tarteel",
      "about.subtitle": "We build refined digital Islamic tools that unite calm design, engineering excellence, and strict user privacy.",
      "about.c1Title": "Why Tarteel?",
      "about.c1Desc": "Tarteel was created to provide a single, serene, completely ad-free sanctuary uniting daily Quran reading, Azkar, and interactive memorization circles.",
      "about.c2Title": "Privacy & Security by Design",
      "about.c2Desc": "All user sessions and personal data are protected with end-to-end encrypted transport and modern security hardening with zero commercial tracking.",
      "about.c3Title": "Crafted by Orivex Technology",
      "about.c3Desc": "Engineered with Clean Architecture and automated signed releases so users always receive verified, high-reliability updates directly from the official site.",
      "footer.rights": "© 2026 Tarteel — All rights reserved by Orivex Technology"
    }
  };

  function applyLang(lang) {
    const dict = I18N[lang] || I18N.ar;
    document.documentElement.lang = lang;
    document.documentElement.dir = dict.dir;
    document.body.classList.toggle("ltr", lang === "en");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });

    const btn = document.getElementById("lang-toggle");
    if (btn) btn.textContent = dict.langLabel;
  }

  function initLang() {
    const saved = localStorage.getItem(STORAGE_KEY) || "ar";
    applyLang(saved === "en" ? "en" : "ar");

    const btn = document.getElementById("lang-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const current = document.documentElement.lang === "en" ? "en" : "ar";
        const next = current === "ar" ? "en" : "ar";
        localStorage.setItem(STORAGE_KEY, next);
        applyLang(next);
      });
    }
  }

  async function loadReleaseMeta() {
    const versionEl = document.getElementById("release-version");
    const sizeEl = document.getElementById("release-size");
    const dateEl = document.getElementById("release-date");
    const signedEl = document.getElementById("release-signed");
    const shaEl = document.getElementById("release-sha256");
    const dlLinks = document.querySelectorAll("[data-apk-download]");

    if (!versionEl && dlLinks.length === 0) return;

    try {
      const res = await fetch("/downloads/release.json", { cache: "no-store" });
      if (!res.ok) return;
      const meta = await res.json();

      if (versionEl && meta.version) versionEl.textContent = `v${meta.version}`;
      if (sizeEl && meta.sizeMB) sizeEl.textContent = meta.sizeMB;
      if (dateEl && meta.builtAt) {
        const d = new Date(meta.builtAt);
        dateEl.textContent = Number.isNaN(d.getTime())
          ? meta.builtAt
          : d.toISOString().slice(0, 10);
      }
      if (signedEl && meta.signedBy) signedEl.textContent = meta.signedBy;
      if (shaEl && meta.sha256) shaEl.textContent = meta.sha256;

      if (meta.downloadUrl) {
        dlLinks.forEach((a) => {
          a.setAttribute("href", meta.downloadUrl);
          a.setAttribute("download", meta.fileName || "tarteel-latest.apk");
        });
      }
    } catch {
      // Static fallback link (/downloads/tarteel-latest.apk) remains active
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLang();
    void loadReleaseMeta();
  });
})();

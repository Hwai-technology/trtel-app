import { router, type Href } from "expo-router";

type NavRefLike = {
  isReady: () => boolean;
  canGoBack: () => boolean;
  goBack: () => void;
};

let navRef: NavRefLike | null = null;
let currentPath = "/";
let historyStack: string[] = ["/"];
let isNavigatingBack = false;

export function registerNavigationRef(ref: NavRefLike | null) {
  navRef = ref;
}

export function recordPath(pathname: string) {
  currentPath = pathname || "/";

  if (isNavigatingBack) {
    isNavigatingBack = false;
    return;
  }

  if (currentPath === "/") {
    historyStack = ["/"];
    return;
  }

  if (historyStack[historyStack.length - 1] !== currentPath) {
    historyStack.push(currentPath);
    if (historyStack.length > 50) {
      historyStack.shift();
    }
  }
}

export function getCurrentPath() {
  return currentPath;
}

/**
 * Navigates back reliably across all Expo Router stacks and tabs.
 * Returns `true` if back navigation was handled, or `false` if already on the Home root (`/`).
 */
export function goBackSafely(): boolean {
  if (currentPath === "/" || currentPath === "") {
    return false;
  }

  const fromPath = currentPath;

  if (
    historyStack.length > 1 &&
    historyStack[historyStack.length - 1] === fromPath
  ) {
    historyStack.pop();
  }
  const fallbackTarget = historyStack[historyStack.length - 1] || "/";

  isNavigatingBack = true;

  if (navRef && navRef.isReady() && navRef.canGoBack()) {
    navRef.goBack();
    setTimeout(() => {
      if (currentPath === fromPath) {
        isNavigatingBack = true;
        router.replace(fallbackTarget as Href);
      }
    }, 80);
    return true;
  }

  if (router.canGoBack()) {
    router.back();
    setTimeout(() => {
      if (currentPath === fromPath) {
        isNavigatingBack = true;
        router.replace(fallbackTarget as Href);
      }
    }, 80);
    return true;
  }

  router.replace(fallbackTarget as Href);
  return true;
}

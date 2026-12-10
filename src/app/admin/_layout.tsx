import { Redirect, Stack, type Href } from "expo-router";

import { useAuth } from "@/context/AuthContext";

export default function AdminLayout() {
  const { isAuthenticated, isAdmin, isLoaded } = useAuth();

  if (isLoaded && (!isAuthenticated || !isAdmin)) {
    return <Redirect href={"/" as Href} />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

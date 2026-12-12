import { useAuth } from "@/context/AuthContext";

import LoginScreen from "./login";
import RegisterScreen from "./register";

export default function AuthIndexScreen() {
  const { preferredAuthRoute } = useAuth();
  return preferredAuthRoute === "register" ? <RegisterScreen /> : <LoginScreen />;
}

import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function OAuthCallbackPage() {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const { saveSession } = useAuth();
  const { notify } = useToast();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    const accessToken = search.get("accessToken");
    const refreshToken = search.get("refreshToken");
    if (!accessToken) {
      notify("Social sign-in could not be completed.", "error");
      navigate("/login", { replace: true });
      return;
    }
    saveSession({
      id: search.get("id"),
      name: search.get("name"),
      email: search.get("email"),
      role: search.get("role"),
      accessToken,
      refreshToken,
    });
    notify("Welcome back.");
    navigate("/", { replace: true });
  }, [navigate, notify, saveSession, search]);

  return <main className="page-shell content-page"><p>Completing sign-in...</p></main>;
}

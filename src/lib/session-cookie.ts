export function hasSession(): boolean {
  if (typeof document === "undefined") return false;
  const cookies = document.cookie.split("; ");
  for (const entry of cookies) {
    const [name, value] = entry.split("=");
    if (!name.startsWith("sb-") || !name.endsWith("-auth-token")) continue;
    try {
      const session = JSON.parse(decodeURIComponent(value));
      const jwt = session?.access_token as string | undefined;
      if (!jwt) return false;
      const payload = JSON.parse(
        atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
      );
      if (typeof payload.exp === "number") return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
  return false;
}
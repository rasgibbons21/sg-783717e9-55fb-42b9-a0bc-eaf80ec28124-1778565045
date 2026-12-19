import { useEffect, useState } from "react";
import { APP_COOKIE, appForRequest, type AppId } from "@/lib/apps";

/** Which Bloom app this browser is in: its subdomain, or a preview that opted in with ?app=. */
export function useAppId(): AppId {
  const [app, setApp] = useState<AppId>("main");
  useEffect(() => {
    const cookie = document.cookie.split("; ").find((c) => c.startsWith(`${APP_COOKIE}=`))?.split("=")[1];
    setApp(appForRequest(window.location.hostname, cookie));
  }, []);
  return app;
}

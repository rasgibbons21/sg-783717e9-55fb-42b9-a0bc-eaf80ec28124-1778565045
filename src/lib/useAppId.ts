import { useEffect, useState } from "react";
import { APP_COOKIE, isIncomeHost, type AppId } from "@/lib/apps";

/** Which Bloom app this browser is in: the income subdomain, or a preview that opted in with ?app=income. */
export function useAppId(): AppId {
  const [app, setApp] = useState<AppId>("main");
  useEffect(() => {
    const cookie = document.cookie.split("; ").find((c) => c.startsWith(`${APP_COOKIE}=`))?.split("=")[1];
    if (isIncomeHost(window.location.hostname) || cookie === "income") setApp("income");
  }, []);
  return app;
}

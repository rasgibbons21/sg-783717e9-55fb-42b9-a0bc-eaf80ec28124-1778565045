import type { BrokerConfig } from "@/config/brokers";
import { supabase } from "@/integrations/supabase/client";
import { trackBrokerClick } from "@/lib/analytics";

/**
 * Logs a click on a broker's link: which broker, which page it came from and whether the link was an affiliate one.
 * If the page column hasn't been added to the database yet, the click is still saved without it.
 */
export function recordBrokerClick(broker: BrokerConfig, sourcePage: string, isAffiliate: boolean): void {
  trackBrokerClick(broker.name);
  supabase.auth
    .getSession()
    .then(async ({ data: { session } }) => {
      const row = { broker_name: broker.name, user_id: session?.user?.id ?? null, is_affiliate: isAffiliate };
      const { error } = await supabase.from("broker_clicks").insert({ ...row, source_page: sourcePage });
      if (error && /source_page|column/i.test(error.message)) await supabase.from("broker_clicks").insert(row);
    })
    .then(undefined, () => undefined);
}

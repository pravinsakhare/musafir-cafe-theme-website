import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
export const sessionOptions = queryOptions({
  queryKey: ["auth-user"],
  queryFn: async () => (await supabase.auth.getUser()).data.user,
  retry: false,
});

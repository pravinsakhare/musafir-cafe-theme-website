import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canReview, reviewSchema } from "./rules";
export const getAdminInbox = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw new Error("Unable to verify administrator access.");
    if (!allowed) return { allowed: false, rows: [] };
    const { data, error } = await context.supabase
      .from("cafe_submissions")
      .select("id,kind,name,email,title,message,review_state,created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error("Unable to load the inbox. Please try again.");
    return { allowed: true, rows: data ?? [] };
  });
export const reviewSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || !allowed) throw new Error("Administrator access required.");
    const { data: row, error: readError } = await context.supabase
      .from("cafe_submissions")
      .select("kind")
      .eq("id", data.id)
      .single();
    if (readError || !row || !canReview(row.kind, data.state))
      throw new Error("This review action is not available.");
    const { data: updated, error } = await context.supabase
      .from("cafe_submissions")
      .update({ review_state: data.state })
      .eq("id", data.id)
      .select("id")
      .single();
    if (error || !updated) throw new Error("The review could not be saved.");
    return { success: true };
  });

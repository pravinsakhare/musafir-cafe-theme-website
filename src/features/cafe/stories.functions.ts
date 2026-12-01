import { createServerFn } from "@tanstack/react-start";
export const getPublishedStories = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return [];
  const headers = new Headers({ apikey: key });
  if (!key.startsWith("sb_")) headers.set("Authorization", `Bearer ${key}`);
  const response = await fetch(
    `${url}/rest/v1/published_cafe_stories?select=id,name,title,message,created_at&order=created_at.desc&limit=100`,
    { headers },
  );
  if (!response.ok) throw new Error("The traveller stories could not be loaded.");
  const rows: unknown = await response.json();
  const { z } = await import("zod");
  return z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        title: z.string(),
        message: z.string(),
        created_at: z.string(),
      }),
    )
    .parse(rows);
});

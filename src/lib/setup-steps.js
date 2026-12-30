// One setup checklist, used on Overview and on "Get set up", so both pages say the same thing.
export async function getSetupSteps(supabase, biz) {
  const id = biz?.id || "00000000-0000-0000-0000-000000000000";
  const [svc, bookings] = await Promise.all([
    supabase.from("services").select("id", { count: "exact", head: true }).eq("business_id", id),
    supabase.from("bookings").select("id", { count: "exact", head: true }).eq("business_id", id),
  ]);
  const subOn = ["active", "trialing"].includes(biz?.sub_status);
  const connected = !!((biz?.meta_phone_number_id && biz?.meta_access_token) || biz?.widget_seen_at || biz?.fb_page_id || biz?.ig_account_id || biz?.vapi_assistant_id);
  const steps = [
    { key: "services", label: "Add your services", sub: "So the AI knows what you offer and for how long", href: "/services", done: (svc.count || 0) > 0 },
    { key: "frontdesk", label: "Set up your AI front desk", sub: "Name, tone, greeting and rules", href: "/ai-front-desk", done: !!(biz?.assistant_name || biz?.tone || biz?.first_greeting) },
    { key: "channel", label: "Connect a channel", sub: "WhatsApp, your website, Facebook or Instagram", href: "/integrations", done: connected },
    { key: "plan", label: "Start your 7-day free trial", sub: "Switches the AI on for WhatsApp, Instagram and Messenger", href: "/billing", done: subOn },
    { key: "booking", label: "Get your first booking", sub: "Share your booking link", href: "/dashboard#links", done: (bookings.count || 0) > 0 },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  return { steps, doneCount, total: steps.length, pct: Math.round((doneCount / steps.length) * 100) };
}

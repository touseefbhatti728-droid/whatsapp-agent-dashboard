import { createClient } from "@/lib/supabase/server";
import { getActiveBusiness } from "@/lib/session";
import { BACKEND_URL } from "@/lib/backend";
import SetupWizard from "@/components/SetupWizard";
import SetupChecklist from "@/components/SetupChecklist";
import { getSetupSteps } from "@/lib/setup-steps";

export default async function SetupPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  // owners: their business · admins: the customer they are managing
  const biz = await getActiveBusiness(user?.id);
  if (!biz) return <div className="card p-8 text-center text-sm text-muted">No business linked yet.</div>;

  const [{ count: facts }, setup] = await Promise.all([
    supabase.from("knowledge_items").select("id", { count: "exact", head: true }).eq("business_id", biz.id).eq("type", "document"),
    getSetupSteps(supabase, biz),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Get set up</h1>
        <p className="page-sub">Your checklist to go live. Click any step to do it — the next one is highlighted.</p>
      </div>
      <SetupChecklist steps={setup.steps} doneCount={setup.doneCount} pct={setup.pct} title={setup.doneCount === setup.total ? "You're all set — your AI receptionist is live" : "Your setup checklist"} />
      <div className="pt-2">
        <h2 className="text-[17px] font-semibold tracking-tight text-text">Quick start from your website</h2>
        <p className="mt-0.5 text-sm text-muted">Have a website? Let the AI learn from it, add the chat to your site, and connect your channels — WordPress, Wix, Shopify or any other site.</p>
      </div>
      <SetupWizard
        state={{
          website: biz.website_url || "",
          learned: (facts || 0) > 0,
          installedAt: biz.widget_seen_at || null,
          installedOn: biz.widget_origin || null,
          whatsapp: !!biz.meta_phone_number_id,
          page: biz.fb_page_name || null,
          instagram: biz.ig_username || null,
          phone: biz.voice_number || null,
        }}
        snippet={`<script src="${BACKEND_URL}/public/widget.js" data-business="${biz.id}" async></script>`}
        bookingUrl={`https://app.nextreply.io/book/${biz.id}`}
      />
    </div>
  );
}

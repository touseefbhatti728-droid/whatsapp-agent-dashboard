import { createClient } from "@/lib/supabase/server";
import { getActiveBusiness } from "@/lib/session";
import ConnectSocial from "@/components/ConnectSocial";
import ShopifyCard from "@/components/ShopifyCard";

export default async function ChannelsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  // owners: their business · admins: the customer they are managing
  const biz = await getActiveBusiness(user?.id);
  if (!biz) return <div className="card p-8 text-center text-sm text-muted">No business linked yet.</div>;
  const ready = "fb_page_id" in biz;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Instagram, Messenger & store</h1>
        <p className="page-sub">Connect your Facebook Page and its Instagram account — the same AI answers DMs, books appointments and hands over to you, all in one inbox.</p>
      </div>
      {/* Until Meta approves Messenger/Instagram permissions for NextReply, Meta's window can refuse new Pages.
          Set NEXT_PUBLIC_SOCIAL_SELF_SERVE=on (or delete this block) once approved. */}
      {!biz.fb_page_id && process.env.NEXT_PUBLIC_SOCIAL_SELF_SERVE !== "on" && (
        <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold">i</span>
          <div className="space-y-1">
            <p className="font-semibold">Instagram &amp; Messenger are being approved by Meta</p>
            <p>Connecting your own Page opens as soon as Meta approves NextReply. If Meta's window shows an error or no Pages, that's why — nothing is wrong with your account. Email <a className="font-semibold underline" href="mailto:support@nextreply.io?subject=Connect%20Instagram%20%2F%20Messenger">support@nextreply.io</a> and we'll tell you the moment it's on.</p>
          </div>
        </div>
      )}
      {!ready ? (
        <div className="card px-5 py-12 text-center">
          <p className="text-sm font-medium text-text">Not switched on yet</p>
          <p className="mt-1 text-sm text-muted">Your provider needs to run a quick database update.</p>
        </div>
      ) : (
        <ConnectSocial
          connected={biz.fb_page_id ? { page: biz.fb_page_name, instagram: biz.ig_username } : null}
          configId={process.env.NEXT_PUBLIC_FB_PAGES_CONFIG_ID || ""}
          appId={process.env.NEXT_PUBLIC_FB_APP_ID || ""}
        />
      )}
      {"shopify_domain" in biz && <ShopifyCard domain={biz.shopify_domain || ""} />}
    </div>
  );
}

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ConnectWhatsApp from "@/components/ConnectWhatsApp";
import WhatsAppSetupGuide from "@/components/WhatsAppSetupGuide";
import { getActiveBusiness } from "@/lib/session";

export default async function ConnectWhatsAppPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  // owners: their business · admins: the customer they are managing
  const activeBizId = (await getActiveBusiness(user?.id))?.id ?? "00000000-0000-0000-0000-000000000000"; // no business -> matches nothing

  const { data: biz } = await supabase
    .from("businesses")
    .select("whatsapp_number, meta_phone_number_id, sub_status")
    .eq("id", activeBizId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Connect WhatsApp</h1>
        <p className="page-sub">Connect the WhatsApp number your customers already message. Your AI receptionist replies as soon as WhatsApp is connected and your plan or free trial is on.</p>
      </div>
      {/* Until Meta approves NextReply as a Tech Provider, Meta's window can refuse new businesses.
          Flip NEXT_PUBLIC_WA_SELF_SERVE=on (or delete this block) once approved. */}
      {!biz?.meta_phone_number_id && process.env.NEXT_PUBLIC_WA_SELF_SERVE !== "on" && (
        <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold">i</span>
          <div className="space-y-1">
            <p className="font-semibold">Meta is approving NextReply for WhatsApp right now</p>
            <p>If Meta's window says it <i>"can't onboard customers at the moment"</i>, that's this approval — nothing is wrong with your account. It switches on by itself when Meta approves.</p>
            <p>In the meantime, add your services, set up your AI front desk and put the website chat live. Want WhatsApp sooner? Email <a className="font-semibold underline" href="mailto:support@nextreply.io?subject=Connect%20my%20WhatsApp">support@nextreply.io</a> and we'll connect it with you.</p>
          </div>
        </div>
      )}
      {/* "Connected" only when Meta's number id is saved — a typed number alone can't send. */}
      <ConnectWhatsApp
        connectedNumber={biz?.meta_phone_number_id ? (biz?.whatsapp_number || "connected") : null}
        aiOn={["active", "trialing"].includes(biz?.sub_status)}
      />
      <WhatsAppSetupGuide />
    </div>
  );
}

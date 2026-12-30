"use client";

import { useEffect, useRef, useState } from "react";
import { connectWhatsApp } from "@/lib/whatsapp-actions";
import { toast } from "@/lib/toast";

const FB_APP_ID = process.env.NEXT_PUBLIC_FB_APP_ID;
// "NextReply WA Embedded Signup" config (Login variation: WhatsApp Embedded Signup).
// The old NEXT_PUBLIC_FB_CONFIG_ID (1150166930879959) is a "General" login config, so Meta
// never showed the WhatsApp account / number steps. Config IDs are public, not secrets.
const FB_CONFIG_ID = process.env.NEXT_PUBLIC_FB_WA_CONFIG_ID || "1491040939811944";
const GV = process.env.NEXT_PUBLIC_FB_GRAPH_VERSION || "v21.0";

export default function ConnectWhatsApp({ connectedNumber, aiOn = true }) {
  const [status, setStatus] = useState("idle"); // idle | connecting | saving | done | error
  const [msg, setMsg] = useState("");
  const [coexist, setCoexist] = useState(true); // which way to connect: keep the WhatsApp Business app (default) or a new number
  const sessionRef = useRef({});

  useEffect(() => {
    if (!FB_APP_ID || typeof window === "undefined") return;

    if (window.FB) {
      try { window.FB.init({ appId: FB_APP_ID, autoLogAppEvents: true, xfbml: false, version: GV }); } catch (_) {}
    } else {
      window.fbAsyncInit = function () {
        window.FB.init({ appId: FB_APP_ID, autoLogAppEvents: true, xfbml: false, version: GV });
      };
      (function (d, s, id) {
        if (d.getElementById(id)) return;
        const js = d.createElement(s);
        js.id = id;
        js.src = "https://connect.facebook.net/en_US/sdk.js";
        d.getElementsByTagName("head")[0].appendChild(js);
      })(document, "script", "facebook-jssdk");
    }

    // Embedded Signup posts the new WABA id + phone number id via window messages
    function onMessage(event) {
      let host = "";
      try { host = new URL(event.origin).hostname; } catch (_) { return; }
      if (!/(^|\.)facebook\.com$/.test(host)) return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data && data.type === "WA_EMBEDDED_SIGNUP" && data.data) {
          if (data.data.phone_number_id) sessionRef.current.phone_number_id = data.data.phone_number_id;
          if (data.data.waba_id) sessionRef.current.waba_id = data.data.waba_id;
          if (data.event) sessionRef.current.event = data.event;
          // Remember where the user stopped, to explain a cancel clearly
          if (data.event === "CANCEL") {
            sessionRef.current.cancelStep = data.data.current_step || null;
            sessionRef.current.cancelError = data.data.error_message || null;
          }
          // v4 reports Meta-side failures as a separate ERROR event
          if (data.event === "ERROR") sessionRef.current.cancelError = data.data.error_message || "unknown error";
        }
      } catch (_) {}
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  function launch(coexistence) {
    if (!FB_APP_ID || !FB_CONFIG_ID) {
      setStatus("error");
      setMsg("WhatsApp connect isn't configured yet.");
      return;
    }
    if (!window.FB) {
      setStatus("error");
      setMsg("Facebook is still loading — try again in 2 seconds.");
      return;
    }
    setStatus("connecting");
    setMsg("");
    sessionRef.current = {};

    // NOTE: the Facebook SDK rejects async callbacks ("Expression is of type
    // asyncfunction, not function"), so this must be a plain function that
    // kicks off the async work with .then()/.catch().
    window.FB.login(
      function (response) {
        const code = response && response.authResponse && response.authResponse.code;
        if (!code) {
          const info = sessionRef.current || {};
          setStatus("error");
          setMsg(
            info.cancelError ? "Meta stopped the setup: " + info.cancelError
            : info.cancelStep ? "The Meta window was closed before the last step (" + String(info.cancelStep).replace(/_/g, " ").toLowerCase() + "). Click Connect again to finish."
            : "The Meta window didn't finish. If no window opened, allow pop-ups for this site in your browser and click Connect again."
          );
          return;
        }
        setStatus("saving");
        const info = sessionRef.current || {};
        connectWhatsApp({
          code,
          phoneNumberId: info.phone_number_id || null,
          wabaId: info.waba_id || null,
          coexistence: !!coexistence || info.event === "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING",
          redirectUri: window.location.origin + window.location.pathname,
        })
          .then(function (r) {
            if (r && r.ok) {
              setStatus("done");
              const num = r.phoneNumber ? " (" + r.phoneNumber + ")" : "";
              if (r.aiOn) {
                setMsg("WhatsApp connected ✅" + num + " Send a test message from another phone to check the AI replies.");
                toast.success("WhatsApp connected", "Your AI now replies to customers.");
              } else {
                setMsg("WhatsApp connected ✅" + num + " Your AI is still off — start your free trial in Billing to switch it on.");
                toast.success("WhatsApp connected", "Start your free trial in Billing to switch the AI on.");
              }
            } else {
              setStatus("error");
              setMsg((r && r.error) || "Connection failed. Please try again.");
              toast.error("WhatsApp connect failed", (r && r.error) || undefined);
            }
          })
          .catch(function (e) {
            setStatus("error");
            setMsg((e && e.message) || "Connection failed. Please try again.");
          });
      },
      {
        config_id: FB_CONFIG_ID,
        response_type: "code",
        override_default_response_type: true,
        // Embedded Signup v4 (v2/v3 stopped on 2026-10-15): no version/sessionInfoVersion —
        // the version and products come from the Login for Business configuration.
        // featureType "whatsapp_business_app_onboarding" = Coexistence: the number keeps
        // working in the owner's WhatsApp Business app AND on NextReply's AI.
        extras: coexistence ? { featureType: "whatsapp_business_app_onboarding" } : {},
      }
    );
  }

  if (!FB_APP_ID) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5 text-sm text-muted">
        WhatsApp connect isn't set up yet.
      </div>
    );
  }

  const busy = status === "connecting" || status === "saving";

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#25D366]/10 text-[#25D366]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-1.6-.8-2.7-1.4-3.8-3.2-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 2.5 1 3 1 3.5.9.7-.1 1.7-.7 1.9-1.4.2-.6.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2z"/></svg>
        </span>
        <div>
          <p className="text-base font-semibold text-text">WhatsApp</p>
          <p className="text-sm text-muted">{connectedNumber ? "Connected: +" + String(connectedNumber).replace(/\D/g, "").replace(/^00/, "") : "Connect your WhatsApp Business number"}</p>
        </div>
      </div>

      {/* 1) pick how — 2) one big Connect button */}
      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">1. How do you use this number today?</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="How do you use this number">
        {[
          { v: true, title: "I use the WhatsApp Business app on this number", sub: "Recommended. Keep using the app on your phone — your chats and contacts stay, and the AI replies too. You'll scan a QR code in the app." },
          { v: false, title: "New number / not on WhatsApp", sub: "The number will work only through NextReply (it can't be used in the WhatsApp app at the same time)." },
        ].map((o) => {
          const on = coexist === o.v;
          return (
            <button key={String(o.v)} type="button" role="radio" aria-checked={on} onClick={() => setCoexist(o.v)} disabled={busy}
              className={`flex items-start gap-3 rounded-xl p-4 text-left transition disabled:opacity-60 ${on ? "border-2 border-[#25D366] bg-[#25D366]/5" : "border border-line hover:bg-black/[0.02]"}`}>
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-[#25D366]" : "border-line"}`}>
                {on && <span className="h-2.5 w-2.5 rounded-full bg-[#25D366]" />}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-text">{o.title}</span>
                <span className="text-xs text-muted">{o.sub}</span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">2. Connect</p>
      <button type="button" onClick={() => launch(coexist)} disabled={busy}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-base font-semibold text-white shadow-[0_10px_24px_-10px_rgba(37,211,102,0.8)] transition hover:bg-[#1fb257] disabled:opacity-60 sm:w-auto">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-1.6-.8-2.7-1.4-3.8-3.2-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 2.5 1 3 1 3.5.9.7-.1 1.7-.7 1.9-1.4.2-.6.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2z"/></svg>
        {busy ? "Connecting…" : connectedNumber ? "Reconnect WhatsApp" : "Connect WhatsApp"}
      </button>

      {busy && <p className="mt-3 text-sm text-muted">Connecting… finish the steps in the Meta window.</p>}

      {msg && (
        <p className={"mt-3 text-sm " + (status === "done" ? "text-[#1a8f4c]" : status === "error" ? "text-red-600" : "text-muted")}>{msg}</p>
      )}

      <p className="mt-4 text-xs text-muted">
        A secure Meta window opens where you log in with Facebook, choose your business and verify your WhatsApp number.
      </p>
    </div>
  );
}

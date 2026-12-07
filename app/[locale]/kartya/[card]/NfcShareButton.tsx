"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

export default function NfcShareButton({
  href, title, label, copied, shareLink, className,
}: {
  href: string; title: string; label: string; copied: string;
  shareLink: string; className: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url: href });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(href);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={share}>
        <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        {label}
      </button>
      {status === "copied" && <span role="status" className="col-span-2 basis-full text-sm text-[#ead8b1]">{copied}</span>}
      {status === "manual" && (
        <label className="col-span-2 block basis-full text-sm text-[#ead8b1]">
          {shareLink}
          <input type="url" readOnly value={href} onFocus={(event) => event.currentTarget.select()}
            className="mt-1 block w-full rounded-lg border border-[#deca9d]/35 bg-[#202622] p-2 text-sm text-white" />
        </label>
      )}
    </>
  );
}

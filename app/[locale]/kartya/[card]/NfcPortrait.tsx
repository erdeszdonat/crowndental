"use client";

import Image from "next/image";
import { UserRound } from "lucide-react";
import { useState } from "react";

export default function NfcPortrait({
  src, name, sizes, primary = false,
}: {
  src?: string; name: string; sizes: string; primary?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const showPhoto = src && failedSrc !== src;
  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-[#2b322e]">
      {showPhoto ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes={sizes}
          loading={primary ? "eager" : "lazy"}
          fetchPriority={primary ? "high" : "auto"}
          className="object-cover object-top"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-[#d9c39a]" aria-hidden="true">
          <UserRound className="h-10 w-10" strokeWidth={1} />
        </div>
      )}
    </div>
  );
}

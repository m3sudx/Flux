import Image from "next/image";
import { cn } from "@/lib/cn";

interface LogoProps {
  showWordmark?: boolean;
  size?: "sm" | "md";
  src?: string;
  className?: string;
}

export function Logo({
  showWordmark = true,
  size = "md",
  src = "/logo.png",
  className,
}: LogoProps) {
  const tileDims = size === "sm" ? "h-7 w-7 p-1" : "h-8 w-8 p-1.5";
  const imgSize = size === "sm" ? 20 : 22;

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-[7px] border border-border bg-canvas",
          tileDims
        )}
      >
        <Image
          src={src}
          alt="Flux logo"
          width={imgSize}
          height={imgSize}
          className="h-full w-full object-contain"
          priority
        />
      </div>

      {showWordmark && (
        <span className="text-base font-semibold tracking-tight text-ink">
          Flux
        </span>
      )}
    </div>
  );
}
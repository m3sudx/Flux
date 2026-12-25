import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/cn";

interface LogoProps {
  showWordmark?: boolean;
  size?: "sm" | "md";
  src?: string | StaticImageData;
  className?: string;
}

export function Logo({
  showWordmark = true,
  size = "md",
  src = "/logo.png",
  className,
}: LogoProps) {
  const tileDims = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const imgSize = size === "sm" ? 28 : 32;

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-[7px] bg-canvas",
          tileDims
        )}
      >
        <Image
          src={src}
          alt="Flux logo"
          width={imgSize}
          height={imgSize}
          className="h-full w-full object-cover"
          priority
          unoptimized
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
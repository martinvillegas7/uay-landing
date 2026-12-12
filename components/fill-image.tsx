import Image from "next/image";
import { canOptimizeImage } from "@/lib/format";
import { cn } from "@/lib/utils";

export function FillImage({
  src,
  alt,
  sizes,
  priority,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) return null;
  if (!canOptimizeImage(src)) {
    return <img src={src} alt={alt} className={cn("absolute inset-0 h-full w-full", className)} />;
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} />;
}

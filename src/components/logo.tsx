import Image from "next/image";
import { cn } from "@/lib/cn";

export function Logo({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <span className={cn("relative block", className)}>
      <Image
        src="/logo.png"
        alt="Osidura Food"
        fill
        priority={priority}
        sizes="200px"
        className="object-contain object-left"
      />
    </span>
  );
}

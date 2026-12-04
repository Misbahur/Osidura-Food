import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * The supplied artwork is a dark-navy lockup, so it needs a recoloured twin to
 * stay legible on dark surfaces. Both files are pre-rendered from the same
 * source PNG, so we just swap which one is visible.
 */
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
        className="object-contain object-left dark:opacity-0"
      />
      <Image
        src="/logo-light.png"
        alt=""
        aria-hidden
        fill
        priority={priority}
        sizes="200px"
        className="object-contain object-left opacity-0 dark:opacity-100"
      />
    </span>
  );
}

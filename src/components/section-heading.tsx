"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Props {
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
}

export function SectionHeading({ title, description, href, hrefLabel }: Props) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-brand hover:underline sm:flex"
        >
          {hrefLabel}
          <ArrowRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

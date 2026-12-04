import { Suspense } from "react";
import type { Metadata } from "next";
import { MenuBrowser } from "@/components/menu-browser";

export const metadata: Metadata = {
  title: "Menu",
};

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="container-page py-16 text-sm text-muted">…</div>}>
      <MenuBrowser />
    </Suspense>
  );
}

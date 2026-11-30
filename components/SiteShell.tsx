"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Footer from "./Footer";
import RevealOnScroll from "./RevealOnScroll";
import { SiteProvider } from "./SiteContext";

function RouteFooter() {
  const pathname = usePathname();
  const hideFooter = pathname === "/projects" || pathname.startsWith("/admin");

  return hideFooter ? null : (
    <RevealOnScroll>
      <Footer projectPage={pathname.startsWith("/projects/")} />
    </RevealOnScroll>
  );
}

export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <SiteProvider>
      {children}
      <Suspense fallback={null}>
        <RouteFooter />
      </Suspense>
    </SiteProvider>
  );
}

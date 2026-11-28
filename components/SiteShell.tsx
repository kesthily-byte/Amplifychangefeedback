"use client";

import type { ReactNode } from "react";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { SiteProvider } from "./SiteContext";

export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <SiteProvider>
      <Navbar />
      {children}
      <Footer />
    </SiteProvider>
  );
}

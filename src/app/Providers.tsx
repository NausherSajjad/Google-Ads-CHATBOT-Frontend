"use client";

import React from "react";
import { ThemeProvider } from "next-themes";
import { AutomationProvider } from "./AutomationProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AutomationProvider>
        {children}
      </AutomationProvider>
    </ThemeProvider>
  );
}



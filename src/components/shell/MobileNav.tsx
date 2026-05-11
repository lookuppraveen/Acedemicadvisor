"use client";

import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Sidebar } from "./Sidebar";
import { useUIStore } from "@/lib/store/uiStore";

export function MobileNav() {
  const { mobileNavOpen, setMobileNavOpen } = useUIStore();

  return (
    <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
      <SheetContent
        side="left"
        showCloseButton
        className="w-70 max-w-[85vw] gap-0 bg-sidebar p-0 sm:max-w-sm"
      >
        <Sidebar mobile />
      </SheetContent>
    </Sheet>
  );
}

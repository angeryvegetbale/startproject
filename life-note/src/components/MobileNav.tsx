"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard, CalendarCheck, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    {
      href: "/",
      label: t('nav.dashboard'),
      icon: LayoutDashboard,
    },
    {
      href: "/expenses",
      label: t('nav.expenses'),
      icon: CreditCard,
    },
    {
      href: "/plans",
      label: t('nav.plans'),
      icon: CalendarCheck,
    },
    // Adding a profile link for mobile since sidebar isn't visible
    {
        href: "/profile", // We might need to create this or just link to settings
        label: "Profile",
        icon: User,
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex h-20 items-center justify-around border-t border-slate-200 bg-white/80 px-4 pb-4 pt-2 backdrop-blur-lg md:hidden">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 rounded-xl p-2 transition-colors",
              isActive ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <item.icon
              className={cn("h-6 w-6 transition-transform", isActive && "scale-110")}
              strokeWidth={isActive ? 2.5 : 2}
            />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

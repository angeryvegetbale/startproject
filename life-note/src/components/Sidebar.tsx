"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard, CalendarCheck, LogOut, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    {
      href: "/",
      label: t('nav.dashboard'), // Assuming keys exist, if not I will default to English or fix later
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
  ];

  return (
    <aside className="hidden md:flex h-screen w-20 flex-col items-center justify-between border-r border-slate-200 bg-white py-8 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.05)] z-20">
      <div className="flex flex-col items-center gap-8 w-full">
        {/* Logo or Brand Icon */}
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-lg shadow-slate-900/20">
          <span className="font-bold text-xl">L</span>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-4 w-full px-4">
          <TooltipProvider delayDuration={0}>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-200",
                        isActive
                          ? "bg-blue-50 text-blue-600 shadow-sm"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      <item.icon className="h-6 w-6" strokeWidth={isActive ? 2.5 : 2} />
                      <span className="sr-only">{item.label}</span>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="font-medium">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </TooltipProvider>
        </nav>
      </div>

      {/* User & Settings */}
      <div className="flex flex-col items-center gap-4 w-full px-4">
        <Separator className="w-8" />
        
        <TooltipProvider>
           <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={logout}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
              >
                <LogOut className="h-5 w-5" />
                <span className="sr-only">{t('auth.logout')}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">{t('auth.logout')}</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <Link href="/profile" className="relative">
            <Avatar className="h-10 w-10 cursor-pointer border-2 border-white shadow-md ring-2 ring-slate-100 transition-transform hover:scale-105">
                <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user?.username || 'user'}`} />
                <AvatarFallback className="bg-slate-200 text-slate-600">
                    {user?.username?.[0]?.toUpperCase() || 'U'}
                </AvatarFallback>
            </Avatar>
        </Link>
      </div>
    </aside>
  );
}

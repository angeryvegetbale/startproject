"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { format } from "date-fns";
import { zhCN, enUS } from "date-fns/locale";

export default function DashboardPage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [stats, setStats] = useState({
    monthlyExpenses: 0,
    pendingPlans: 0,
    completedPlans: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [expenses, plans] = await Promise.all([
          api.expenses.getAll(),
          api.plans.getAll(),
        ]);

        // Calculate Monthly Expenses
        const currentMonth = new Date().getMonth();
        const monthlyTotal = Array.isArray(expenses) 
            ? expenses
                .filter((e: any) => {
                  const expenseDate = e.recordDate ? new Date(e.recordDate) : new Date();
                  return expenseDate.getMonth() === currentMonth;
                })
                .reduce((sum: number, e: any) => sum + Number(e.amount), 0)
            : 0;

        // Calculate Plan Stats
        const pending = Array.isArray(plans) ? plans.filter((p: any) => p.status !== 'COMPLETED').length : 0;
        const completed = Array.isArray(plans) ? plans.filter((p: any) => p.status === 'COMPLETED').length : 0;

        setStats({
          monthlyExpenses: monthlyTotal,
          pendingPlans: pending,
          completedPlans: completed,
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      }
    };

    fetchData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.greeting.morning');
    if (hour < 18) return t('dashboard.greeting.afternoon');
    return t('dashboard.greeting.evening');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {getGreeting()}, {user?.username || 'User'}
          </h1>
          <p className="text-slate-500 mt-1">
            {format(new Date(), language === 'zh' ? "yyyy年MM月dd日 EEEE" : "EEEE, MMMM do, yyyy", {
              locale: language === 'zh' ? zhCN : enUS
            })}
          </p>
        </div>
        <div className="flex gap-2">
            <Link href="/expenses">
                <Button size="sm" className="rounded-xl shadow-md shadow-blue-500/20 bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="mr-2 h-4 w-4" /> {t('dashboard.trackMoney')}
                </Button>
            </Link>
            <Link href="/plans">
                <Button size="sm" variant="outline" className="rounded-xl border-slate-200 shadow-sm">
                    <Plus className="mr-2 h-4 w-4" /> {t('dashboard.planDay')}
                </Button>
            </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/expenses" className="block transition-transform hover:scale-[1.02]">
            <Card className="rounded-2xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/50 backdrop-blur-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                {t('dashboard.monthlyExpense')}
                </CardTitle>
                <div className="h-8 w-8 rounded-full bg-red-50 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-red-500" />
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-slate-900">
                    ${stats.monthlyExpenses.toFixed(2)}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                +2.5% from last month
                </p>
            </CardContent>
            </Card>
        </Link>

        <Link href="/plans" className="block transition-transform hover:scale-[1.02]">
            <Card className="rounded-2xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/50 backdrop-blur-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                {t('dashboard.pendingTasks')}
                </CardTitle>
                <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center">
                    <Calendar className="h-4 w-4 text-blue-500" />
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-slate-900">
                    {stats.pendingPlans}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                {stats.completedPlans} tasks completed
                </p>
            </CardContent>
            </Card>
        </Link>

        {/* Action Card or Summary */}
        <Card className="rounded-2xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-gradient-to-br from-slate-900 to-slate-800 text-white md:col-span-1 lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">
                Pro Tip
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-medium leading-tight">
                "Review your plans every morning to stay focused."
            </div>
            <Button variant="link" className="text-blue-300 px-0 mt-2 h-auto hover:text-blue-200">
                Go to Planner <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Section (Placeholder) */}
      <div className="grid gap-4 md:grid-cols-2">
         {/* Could add charts or lists here */}
      </div>
    </div>
  );
}

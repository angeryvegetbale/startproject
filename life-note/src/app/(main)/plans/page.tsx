"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { api } from "@/lib/api";
import { Plan } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Trash2, CheckCircle2, Circle, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function PlansPage() {
  const { t } = useLanguage();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [priority, setPriority] = useState<Plan['priority']>("MEDIUM");

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const data = await api.plans.getAll();
      setPlans(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch plans", error);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    try {
      const newPlan = {
        title,
        details,
        priority,
        status: 'PENDING',
        dueDate: new Date().toISOString(),
      };
      await api.plans.create(newPlan);
      setTitle("");
      setDetails("");
      setPriority("MEDIUM");
      setIsDialogOpen(false);
      fetchPlans();
    } catch (error) {
      console.error("Failed to add plan", error);
    }
  };

  const handleToggleComplete = async (plan: Plan) => {
    try {
        const newStatus = plan.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
        // Optimistic update
        const updatedPlans = plans.map(p => 
            p.id === plan.id ? { ...p, status: newStatus as any } : p
        );
        setPlans(updatedPlans);

        await api.plans.update(plan.id, { ...plan, status: newStatus });
    } catch (error) {
        console.error("Failed to update plan", error);
        fetchPlans(); // Revert on error
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.delete') + "?")) return;
    try {
      await api.plans.delete(id);
      fetchPlans();
    } catch (error) {
      console.error("Failed to delete plan", error);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{t('planner.title')}</h1>
            <p className="text-slate-500 mt-1">{t('planner.subtitle')}</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-md shadow-blue-500/20 bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="mr-2 h-4 w-4" /> {t('planner.addTask')}
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{t('planner.addTask')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddPlan} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">{t('planner.taskTitle')}</Label>
                <Input
                  id="title"
                  placeholder={t('planner.taskTitle')}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="rounded-xl border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="details">{t('planner.details')}</Label>
                <Textarea
                  id="details"
                  placeholder={t('planner.details')}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="rounded-xl border-slate-200 resize-none h-24"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">{t('planner.priority')}</Label>
                <select
                  id="priority"
                  className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                >
                  <option value="LOW">{t('planner.priorities.low')}</option>
                  <option value="MEDIUM">{t('planner.priorities.medium')}</option>
                  <option value="HIGH">{t('planner.priorities.high')}</option>
                </select>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full rounded-xl bg-slate-900 text-white hover:bg-slate-800">
                  {t('common.save')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {plans.map((plan) => (
          <div 
            key={plan.id} 
            className={cn(
                "group flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 bg-white shadow-[0_4px_20px_rgb(0,0,0,0.03)] border-none hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]",
                plan.status === 'COMPLETED' && "opacity-60"
            )}
          >
            <button
              onClick={() => handleToggleComplete(plan)}
              className={cn(
                "flex-shrink-0 transition-colors",
                plan.status === 'COMPLETED' ? "text-green-500" : "text-slate-300 hover:text-blue-500"
              )}
            >
              {plan.status === 'COMPLETED' ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : (
                <Circle className="h-6 w-6" />
              )}
            </button>
            
            <div className="flex-grow min-w-0">
              <h3 className={cn(
                "font-semibold text-slate-900 truncate",
                plan.status === 'COMPLETED' && "line-through text-slate-400"
              )}>
                {plan.title}
              </h3>
              {plan.details && (
                <p className={cn(
                  "text-sm text-slate-500 truncate mt-0.5",
                  plan.status === 'COMPLETED' && "line-through"
                )}>
                  {plan.details}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Badge 
                variant="secondary" 
                className={cn(
                    "rounded-lg px-2.5 py-0.5 font-medium border-none",
                    plan.priority === 'HIGH' ? "bg-red-50 text-red-600" :
                    plan.priority === 'MEDIUM' ? "bg-blue-50 text-blue-600" :
                    "bg-slate-100 text-slate-600"
                )}
              >
                {t(`planner.priorities.${plan.priority.toLowerCase()}`)}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(plan.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 hover:bg-red-50 h-8 w-8 rounded-lg"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
        {plans.length === 0 && !loading && (
          <div className="text-center py-20 bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
            <CalendarIcon className="h-12 w-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">{t('planner.noPlans')}</p>
          </div>
        )}
      </div>
    </div>
  );}



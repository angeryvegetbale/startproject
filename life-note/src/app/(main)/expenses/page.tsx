"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { api } from "@/lib/api";
import { Expense } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Trash2, Search } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

const CATEGORIES = ['food', 'transport', 'shopping', 'entertainment', 'study', 'medical', 'other'];

export default function ExpensesPage() {
  const { t } = useLanguage();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Form State
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState('food');
  const [description, setDescription] = useState("");

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const data = await api.expenses.getAll();
      setExpenses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch expenses", error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;

    try {
      const newExpense = {
        amount: parseFloat(amount),
        category: category.toUpperCase(), // Store in uppercase for backend consistency
        description,
        recordDate: format(new Date(), 'yyyy-MM-dd'),
      };
      await api.expenses.create(newExpense);
      setAmount("");
      setDescription("");
      setIsDialogOpen(false);
      fetchExpenses();
    } catch (error) {
      console.error("Failed to add expense", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.delete') + "?")) return;
    try {
      await api.expenses.delete(id);
      fetchExpenses();
    } catch (error) {
      console.error("Failed to delete expense", error);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{t('expenses.title')}</h1>
            <p className="text-slate-500 mt-1">{t('expenses.subtitle')}</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-md shadow-blue-500/20 bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="mr-2 h-4 w-4" /> {t('expenses.addExpense')}
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{t('expenses.addExpense')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddExpense} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="amount">{t('expenses.amount')}</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="rounded-xl border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">{t('expenses.category')}</Label>
                <select
                  id="category"
                  className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t(`expenses.categories.${cat.toLowerCase()}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">{t('expenses.note')}</Label>
                <Input
                  id="description"
                  placeholder={t('expenses.note')}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="rounded-xl border-slate-200"
                />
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

      <div className="rounded-2xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead className="font-semibold text-slate-900">{t('expenses.date')}</TableHead>
              <TableHead className="font-semibold text-slate-900">{t('expenses.category')}</TableHead>
              <TableHead className="font-semibold text-slate-900">{t('expenses.note')}</TableHead>
              <TableHead className="text-right font-semibold text-slate-900">{t('expenses.amount')}</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((expense) => (
              <TableRow key={expense.id} className="hover:bg-slate-50/50 transition-colors">
                <TableCell className="text-slate-500">
                  {format(new Date(expense.recordDate || new Date()), "MMM dd, yyyy")}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="rounded-lg font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 border-none">
                    {t(`expenses.categories.${expense.category?.toLowerCase() || 'other'}`)}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-600 font-medium">{expense.description}</TableCell>
                <TableCell className="text-right font-bold text-slate-900">
                  ¥{Number(expense.amount).toFixed(2)}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(expense.id)}
                    className="text-slate-400 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {expenses.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-slate-400">
                  {t('expenses.noExpenses')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

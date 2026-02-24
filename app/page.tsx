'use client';

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Calendar,
  ArrowRight,
  Plus,
  Minus
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Button, Card, cn } from '@/components/ui-web';
import Link from 'next/link';
import { format, startOfMonth, startOfYear, startOfDay } from 'date-fns';

export default function DashboardPage() {
  const { t } = useTranslation();
  const { session, user } = useAuth();
  const userName = user?.user_metadata?.full_name || 'User';

  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'all' | 'daily' | 'monthly' | 'yearly'>('daily');

  const fetchData = async () => {
    if (!session?.user?.id) return;
    setLoading(true);

    try {
      let query = supabase
        .from('transactions')
        .select(`
          id, type, amount, description, transaction_date,
          categories(name)
        `)
        .eq('user_id', session.user.id)
        .order('transaction_date', { ascending: false });

      if (timeframe !== 'all') {
        let startDate;
        const now = new Date();
        if (timeframe === 'daily') startDate = startOfDay(now);
        else if (timeframe === 'monthly') startDate = startOfMonth(now);
        else if (timeframe === 'yearly') startDate = startOfYear(now);

        if (startDate) {
          query = query.gte('transaction_date', startDate.toISOString());
        }
      }

      const { data, error } = await query;
      if (error) throw error;

      setTransactions(data || []);

      let inc = 0, exp = 0;
      data?.forEach(tx => {
        if (tx.type === 'income') inc += Number(tx.amount);
        else if (tx.type === 'expense') exp += Number(tx.amount);
      });
      setSummary({ income: inc, expense: exp, balance: inc - exp });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [session, timeframe]);

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  const getChartData = (type: 'income' | 'expense') => {
    const dataMap: Record<string, number> = {};
    transactions.filter(tx => tx.type === type).forEach(tx => {
      const cat = tx.categories?.name || t('common.uncategorized');
      dataMap[cat] = (dataMap[cat] || 0) + Number(tx.amount);
    });
    return Object.entries(dataMap).map(([name, value]) => ({ name, value }));
  };

  const expenseData = getChartData('expense');
  const incomeData = getChartData('income');

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">{t('dashboard.hi')} {userName} 👋</h1>
          <p className="text-gray-400 mt-1">Here's what's happening with your money.</p>
        </div>

        <div className="flex bg-gray-900 p-1 rounded-xl border border-gray-800">
          {['all', 'daily', 'monthly', 'yearly'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf as any)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg transition-all",
                timeframe === tf ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
              )}
            >
              {t(`dashboard.${tf}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-blue-600 border-none p-6 text-white overflow-hidden relative">
          <div className="relative z-10">
            <p className="text-blue-100 font-medium">{t('dashboard.totalBalance')}</p>
            <h2 className="text-4xl font-bold mt-2">${summary.balance.toLocaleString()}</h2>
            <div className="mt-4 flex items-center gap-2 text-sm text-blue-100">
              <TrendingUp className="h-4 w-4" />
              <span>Summary for {t(`dashboard.${timeframe}`)}</span>
            </div>
          </div>
          <Wallet className="absolute -right-4 -bottom-4 h-32 w-32 text-blue-500/20" />
        </Card>

        <Card className="p-6 bg-gray-900 border-gray-800">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium">{t('dashboard.income')}</p>
              <h3 className="text-2xl font-bold text-green-500">${summary.income.toLocaleString()}</h3>
            </div>
          </div>
          <Link href="/transactions/add" className="mt-4 flex items-center text-sm text-blue-500 hover:underline">
            <Plus className="h-4 w-4 mr-1" /> Add Income
          </Link>
        </Card>

        <Card className="p-6 bg-gray-900 border-gray-800">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-red-500/10 flex items-center justify-center">
              <TrendingDown className="h-6 w-6 text-red-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium">{t('dashboard.expense')}</p>
              <h3 className="text-2xl font-bold text-red-500">${summary.expense.toLocaleString()}</h3>
            </div>
          </div>
          <Link href="/transactions/add" className="mt-4 flex items-center text-sm text-blue-500 hover:underline">
            <Minus className="h-4 w-4 mr-1" /> Add Expense
          </Link>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {expenseData.length > 0 && (
          <Card className="p-6">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider opacity-50">
              {t('dashboard.expense_breakdown')}
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {expenseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white uppercase tracking-wider opacity-50">
              {t('dashboard.recentTransactions')}
            </h3>
            <Link href="/transactions" className="text-sm text-blue-500 hover:underline flex items-center">
              {t('dashboard.viewAll')} <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
          <div className="space-y-4">
            {transactions.length === 0 ? (
              <p className="text-gray-500 italic py-4">{t('dashboard.no_transactions')}</p>
            ) : (
              transactions.slice(0, 5).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-800/50 hover:bg-gray-800 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-10 w-10 rounded-lg flex items-center justify-center",
                      tx.type === 'income' ? "bg-green-500/10" : "bg-red-500/10"
                    )}>
                      {tx.type === 'income' ? <TrendingUp className="h-5 w-5 text-green-500" /> : <TrendingDown className="h-5 w-5 text-red-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-white">{tx.description || tx.categories?.name}</p>
                      <p className="text-xs text-gray-400">{tx.categories?.name} • {format(new Date(tx.transaction_date), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  <p className={cn(
                    "font-bold",
                    tx.type === 'income' ? "text-green-500" : "text-red-500"
                  )}>
                    {tx.type === 'income' ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Plus,
    Edit3,
    Trash2,
    AlertCircle,
    TrendingDown,
    ChevronRight
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Button, Card, Input, cn } from '@/components/ui-web';
import { startOfMonth } from 'date-fns';

export default function BudgetsPage() {
    const { t } = useTranslation();
    const { session } = useAuth();

    const [budgets, setBudgets] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Form state
    const [amount, setAmount] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        if (!session?.user?.id) return;
        setLoading(true);

        try {
            const { data: catData } = await supabase
                .from('categories')
                .select('*')
                .eq('user_id', session.user.id)
                .eq('type', 'expense');
            setCategories(catData || []);

            const { data: budgetData } = await supabase
                .from('budgets')
                .select('*, categories(name)')
                .eq('user_id', session.user.id);

            const startOfMonthStr = startOfMonth(new Date()).toISOString();

            const budgetsWithProgress = await Promise.all((budgetData || []).map(async (b: any) => {
                const { data: expData } = await supabase
                    .from('transactions')
                    .select('amount')
                    .eq('user_id', session.user.id)
                    .eq('category_id', b.category_id)
                    .eq('type', 'expense')
                    .gte('transaction_date', startOfMonthStr);

                const totalSpent = expData?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
                return { ...b, spent: totalSpent };
            }));

            setBudgets(budgetsWithProgress);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSaveBudget = async () => {
        if (!amount || isNaN(Number(amount))) {
            alert(t('budgets.error_amount'));
            return;
        }
        if (!selectedCategory) {
            alert(t('budgets.error_category'));
            return;
        }

        setLoading(true);
        try {
            if (isEditing) {
                const { error } = await supabase
                    .from('budgets')
                    .update({ amount: Number(amount) })
                    .eq('id', isEditing);
                if (error) throw error;
            } else {
                const existing = budgets.find(b => b.category_id === selectedCategory);
                if (existing) {
                    alert('A budget for this category already exists.');
                    setLoading(false);
                    return;
                }

                const { error } = await supabase
                    .from('budgets')
                    .insert({
                        user_id: session?.user?.id,
                        category_id: selectedCategory,
                        amount: Number(amount),
                        period: 'monthly'
                    });
                if (error) throw error;
            }

            setAmount('');
            setSelectedCategory(null);
            setIsEditing(null);
            fetchData();
        } catch (e: any) {
            alert(e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm(t('budgets.delete_confirm'))) return;
        const { error } = await supabase.from('budgets').delete().eq('id', id);
        if (!error) fetchData();
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white uppercase tracking-tight">{t('tabs.budgets')}</h1>
                <p className="text-gray-400 mt-1">Plan your spending by category and stay within limits.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Budget Form */}
                <Card className="lg:col-span-1 p-6 h-fit bg-gray-900 border-gray-800">
                    <h2 className="text-xl font-bold text-white mb-6">
                        {isEditing ? t('budgets.edit_budget') : t('budgets.add_budget')}
                    </h2>

                    <div className="space-y-6">
                        <div>
                            <label className="text-sm font-medium text-gray-400 mb-2 block">{t('budgets.amount')}</label>
                            <Input
                                type="number"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="bg-gray-800 border-gray-700"
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-400 mb-2 block">{t('budgets.category')}</label>
                            <div className="flex flex-wrap gap-2">
                                {categories.map(cat => (
                                    <button
                                        key={cat.id}
                                        onClick={() => setSelectedCategory(cat.id)}
                                        disabled={!!isEditing}
                                        className={cn(
                                            "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                                            selectedCategory === cat.id
                                                ? "bg-blue-600 border-blue-600 text-white"
                                                : "bg-gray-800 border-gray-700 text-gray-400 hover:text-white"
                                        )}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 pt-4">
                            <Button onClick={handleSaveBudget} disabled={loading} className="w-full">
                                {isEditing ? t('common.save') : t('common.add')}
                            </Button>
                            {isEditing && (
                                <button
                                    onClick={() => { setIsEditing(null); setAmount(''); setSelectedCategory(null); }}
                                    className="text-sm text-gray-400 hover:text-white transition-colors py-2"
                                >
                                    {t('common.cancel')}
                                </button>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Budgets List */}
                <div className="lg:col-span-2 space-y-4">
                    {budgets.length === 0 ? (
                        <Card className="p-12 text-center text-gray-500 italic bg-gray-900/30">
                            {t('budgets.no_budgets')}
                        </Card>
                    ) : (
                        budgets.map(budget => {
                            const percent = Math.min((budget.spent / budget.amount) * 100, 100);
                            const isOver = budget.spent > budget.amount;

                            return (
                                <Card key={budget.id} className="p-6 bg-gray-900 border-gray-800 group hover:border-gray-700 transition-all">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-xl font-bold text-white">{budget.categories?.name}</h3>
                                            <p className="text-sm text-gray-400 mt-1">
                                                Monthly Limit: <span className="text-white font-medium">${budget.amount.toLocaleString()}</span>
                                            </p>
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => {
                                                setIsEditing(budget.id);
                                                setAmount(budget.amount.toString());
                                                setSelectedCategory(budget.category_id);
                                            }} className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg">
                                                <Edit3 className="h-4 w-4" />
                                            </button>
                                            <button onClick={() => handleDelete(budget.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-400">Spending Progress</span>
                                            <span className={cn("font-medium", isOver ? "text-red-500" : "text-white")}>
                                                {percent.toFixed(0)}%
                                            </span>
                                        </div>
                                        <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                                            <div
                                                className={cn("h-full transition-all duration-500", isOver ? "bg-red-500" : "bg-blue-600")}
                                                style={{ width: `${percent}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs pt-1">
                                            <div className="flex items-center gap-1.5">
                                                <TrendingDown className={cn("h-3.5 w-3.5", isOver ? "text-red-500" : "text-gray-500")} />
                                                <span className="text-gray-400">{t('dashboard.spent')}:</span>
                                                <span className={cn("font-medium", isOver ? "text-red-400" : "text-white")}>
                                                    ${budget.spent.toLocaleString()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                {isOver ? (
                                                    <>
                                                        <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                                                        <span className="text-red-500 font-medium">Over by ${(budget.spent - budget.amount).toLocaleString()}</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="text-gray-400">{t('budgets.remaining')}:</span>
                                                        <span className="text-green-500 font-medium">${(budget.amount - budget.spent).toLocaleString()}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

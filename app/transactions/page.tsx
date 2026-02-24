'use client';

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    TrendingUp,
    TrendingDown,
    Trash2,
    Edit3,
    Plus,
    ArrowUpDown
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Button, Card, cn } from '@/components/ui-web';
import { format } from 'date-fns';
import Link from 'next/link';

export default function TransactionsPage() {
    const { t } = useTranslation();
    const { session } = useAuth();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTransactions = async () => {
        if (!session?.user?.id) return;
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('transactions')
                .select(`
          id, type, amount, description, transaction_date,
          categories(name)
        `)
                .eq('user_id', session.user.id)
                .order('transaction_date', { ascending: false });

            if (error) throw error;
            setTransactions(data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm(t('common.confirm_delete'))) return;

        setLoading(true);
        try {
            const { error } = await supabase.from('transactions').delete().eq('id', id);
            if (error) throw error;
            await fetchTransactions();
        } catch (e: any) {
            alert(e.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [session]);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">{t('dashboard.transactions')}</h1>
                    <p className="text-gray-400 mt-1">Keep track of every cent you spend and earn.</p>
                </div>
                <Link href="/transactions/add">
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" /> {t('common.add')}
                    </Button>
                </Link>
            </div>

            <Card className="overflow-hidden border-gray-800 bg-gray-900/50">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-800 bg-gray-800/50">
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t('dashboard.transaction')}</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t('budgets.category')}</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t('dashboard.date')}</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">{t('budgets.amount')}</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">{t('common.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {loading && transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500 italic">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                                            Loading transactions...
                                        </div>
                                    </td>
                                </tr>
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500 italic">
                                        {t('dashboard.no_transactions')}
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "h-8 w-8 rounded-lg flex items-center justify-center",
                                                    tx.type === 'income' ? "bg-green-500/10" : "bg-red-500/10"
                                                )}>
                                                    {tx.type === 'income' ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
                                                </div>
                                                <span className="font-medium text-white">{tx.description || tx.categories?.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-400">
                                            {tx.categories?.name || t('common.uncategorized')}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-400">
                                            {format(new Date(tx.transaction_date), 'MMM dd, yyyy')}
                                        </td>
                                        <td className={cn(
                                            "px-6 py-4 text-sm font-bold text-right",
                                            tx.type === 'income' ? "text-green-500" : "text-red-500"
                                        )}>
                                            {tx.type === 'income' ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link href={`/transactions/${tx.id}`}>
                                                    <button className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-all">
                                                        <Edit3 className="h-4 w-4" />
                                                    </button>
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(tx.id)}
                                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

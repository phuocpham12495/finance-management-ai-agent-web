'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
    LayoutDashboard,
    ReceiptText,
    Wallet,
    MessageSquare,
    User,
    LogOut,
    TrendingUp
} from 'lucide-react';
import { cn } from '@/components/ui-web';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export function Sidebar() {
    const { t } = useTranslation();
    const pathname = usePathname();
    const router = useRouter();

    const menuItems = [
        { icon: LayoutDashboard, label: t('tabs.dashboard'), href: '/' },
        { icon: ReceiptText, label: t('tabs.transactions'), href: '/transactions' },
        { icon: Wallet, label: t('tabs.budgets'), href: '/budgets' },
        { icon: MessageSquare, label: t('tabs.ai_agent'), href: '/chatbot' },
        { icon: User, label: t('tabs.profile'), href: '/profile' },
    ];

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.replace('/auth/login');
    };

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-gray-800 bg-gray-900/50 backdrop-blur-xl">
            <div className="flex h-full flex-col px-4 py-8">
                <div className="flex items-center gap-3 px-2 mb-10">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
                        <TrendingUp className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-2xl font-bold tracking-tight text-white">FinanceAI</span>
                </div>

                <nav className="flex-1 space-y-2">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200',
                                    isActive
                                        ? 'bg-blue-600/10 text-blue-500'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                )}
                            >
                                <item.icon className={cn('h-5 w-5', isActive ? 'text-blue-500' : 'text-gray-400')} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto border-t border-gray-800 pt-6">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-400 transition-all duration-200 hover:bg-red-900/10 hover:text-red-500"
                    >
                        <LogOut className="h-5 w-5" />
                        {t('settings.logout')}
                    </button>
                </div>
            </div>
        </aside>
    );
}

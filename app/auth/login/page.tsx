'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import { Button, Input } from '@/components/ui-web';

export default function LoginPage() {
    const { t } = useTranslation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            setErrorMsg(t('auth.errorEnterDetails'));
            return;
        }
        setErrorMsg('');
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setErrorMsg(error.message);
        } else {
            router.replace('/');
        }
        setLoading(false);
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-950">
            <div className="w-full max-w-sm space-y-8">
                <div className="text-center">
                    <h1 className="text-5xl font-bold tracking-widest text-white">FinanceAI</h1>
                    <p className="mt-4 text-gray-400 text-lg">{t('auth.subtitle')}</p>
                </div>

                <form onSubmit={handleLogin} className="mt-10 space-y-4">
                    {errorMsg && (
                        <div className="p-4 bg-red-900/50 border border-red-500/50 rounded-xl text-red-200 text-sm">
                            {errorMsg}
                        </div>
                    )}
                    <div className="space-y-4">
                        <Input
                            type="email"
                            placeholder={t('auth.emailPlaceholder')}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                            autoComplete="email"
                        />
                        <Input
                            type="password"
                            placeholder={t('auth.passwordPlaceholder')}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                            autoComplete="current-password"
                        />
                    </div>

                    <Button
                        type="submit"
                        className="w-full mt-6 h-14 text-lg"
                        disabled={loading}
                    >
                        {loading ? t('common.loading') : t('auth.signIn')}
                    </Button>
                </form>

                <p className="text-center text-gray-400 mt-8">
                    {t('auth.noAccount')}{' '}
                    <Link href="/auth/signup" className="text-blue-500 font-semibold hover:underline">
                        {t('auth.signUp')}
                    </Link>
                </p>
            </div>
        </div>
    );
}

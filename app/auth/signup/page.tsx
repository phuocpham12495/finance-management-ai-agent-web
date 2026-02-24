'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import { Button, Input } from '@/components/ui-web';

export default function SignupPage() {
    const { t } = useTranslation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const router = useRouter();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password || !confirmPassword) {
            setErrorMsg(t('auth.fillAllFields'));
            return;
        }
        if (password !== confirmPassword) {
            setErrorMsg(t('auth.passwordsNotMatch'));
            return;
        }

        setErrorMsg('');
        setSuccessMsg('');
        setLoading(true);

        const { error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            setErrorMsg(error.message);
        } else {
            setSuccessMsg(t('auth.signupSuccess'));
            // Optional: auto login or redirect after a delay
        }
        setLoading(false);
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-950">
            <div className="w-full max-w-sm space-y-8">
                <div className="text-center">
                    <h1 className="text-5xl font-bold tracking-widest text-white">FinanceAI</h1>
                    <p className="mt-4 text-gray-400 text-lg">{t('auth.signupSubtitle')}</p>
                </div>

                <form onSubmit={handleSignup} className="mt-10 space-y-4">
                    {errorMsg && (
                        <div className="p-4 bg-red-900/50 border border-red-500/50 rounded-xl text-red-200 text-sm">
                            {errorMsg}
                        </div>
                    )}
                    {successMsg && (
                        <div className="p-4 bg-green-900/50 border border-green-500/50 rounded-xl text-green-200 text-sm">
                            {successMsg}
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
                            autoComplete="new-password"
                        />
                        <Input
                            type="password"
                            placeholder={t('auth.confirmPasswordPlaceholder')}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            disabled={loading}
                            autoComplete="new-password"
                        />
                    </div>

                    <Button
                        type="submit"
                        className="w-full mt-6 h-14 text-lg"
                        disabled={loading}
                    >
                        {loading ? t('common.loading') : t('auth.signUp')}
                    </Button>
                </form>

                <p className="text-center text-gray-400 mt-8">
                    {t('auth.haveAccount')}{' '}
                    <Link href="/auth/login" className="text-blue-500 font-semibold hover:underline">
                        {t('auth.signIn')}
                    </Link>
                </p>
            </div>
        </div>
    );
}

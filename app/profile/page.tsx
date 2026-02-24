'use client';

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    User as UserIcon,
    Mail,
    Calendar,
    Languages,
    Volume2,
    LogOut,
    Camera,
    CheckCircle2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Button, Card, Input, cn } from '@/components/ui-web';
import { useRouter } from 'next/navigation';
import i18nConfig from '@/i18n/i18n';

export default function ProfilePage() {
    const { t, i18n } = useTranslation();
    const { user, session } = useAuth();
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [dob, setDob] = useState('');
    const [aiVoice, setAiVoice] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        if (user) {
            const metadata = user.user_metadata || {};
            setName(metadata.full_name || '');
            setAvatarUrl(metadata.avatar_url || '');
            setDob(metadata.dob || '');
            setAiVoice(metadata.ai_voice_enabled === true);
        }
    }, [user]);

    const handleSave = async () => {
        setLoading(true);
        setShowSuccess(false);
        try {
            const { error } = await supabase.auth.updateUser({
                data: {
                    full_name: name,
                    avatar_url: avatarUrl,
                    dob: dob,
                    ai_voice_enabled: aiVoice
                }
            });

            if (error) throw error;
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (e: any) {
            alert(e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.replace('/auth/login');
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div>
                <h1 className="text-3xl font-bold text-white uppercase tracking-tight">{t('tabs.profile')}</h1>
                <p className="text-gray-400 mt-1">Manage your account and app preferences.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="md:col-span-1 p-8 flex flex-col items-center text-center bg-gray-900 border-gray-800">
                    <div className="relative group">
                        <div className="h-32 w-32 rounded-full overflow-hidden border-4 border-gray-800 bg-gray-800 flex items-center justify-center">
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt="Avatar"
                                    className="h-full w-full object-cover"
                                    onError={() => setAvatarUrl('')}
                                />
                            ) : (
                                <UserIcon className="h-12 w-12 text-gray-500" />
                            )}
                        </div>
                        <button className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full text-white hover:bg-blue-500 transition-colors shadow-lg">
                            <Camera className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="mt-6">
                        <h2 className="text-xl font-bold text-white">{name || 'Your Name'}</h2>
                        <p className="text-gray-400 text-sm mt-1">{user?.email}</p>
                    </div>

                    <div className="mt-8 w-full pt-8 border-t border-gray-800">
                        <div className="flex bg-gray-800 p-1 rounded-xl w-full">
                            <button
                                onClick={() => i18nConfig.changeLanguage('en')}
                                className={cn(
                                    "flex-1 py-2 text-xs font-bold rounded-lg transition-all",
                                    i18nConfig.language === 'en' ? "bg-blue-600 text-white shadow-lg" : "text-gray-400"
                                )}
                            >
                                ENGLISH
                            </button>
                            <button
                                onClick={() => i18nConfig.changeLanguage('vi')}
                                className={cn(
                                    "flex-1 py-2 text-xs font-bold rounded-lg transition-all",
                                    i18nConfig.language === 'vi' ? "bg-blue-600 text-white shadow-lg" : "text-gray-400"
                                )}
                            >
                                TIẾNG VIỆT
                            </button>
                        </div>
                    </div>
                </Card>

                <Card className="md:col-span-2 p-8 space-y-8 bg-gray-900 border-gray-800">
                    <div className="space-y-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <UserIcon className="h-5 w-5 text-blue-500" /> {t('settings.personal_info')}
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">{t('settings.full_name')}</label>
                                <Input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="John Doe"
                                    className="bg-gray-800 border-gray-700 h-12"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">{t('settings.dob')}</label>
                                <div className="relative">
                                    <Input
                                        type="date"
                                        value={dob}
                                        onChange={(e) => setDob(e.target.value)}
                                        className="bg-gray-800 border-gray-700 h-12 block w-full"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-gray-800 space-y-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Volume2 className="h-5 w-5 text-blue-500" /> AI Preferences
                        </h3>

                        <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-800/50 border border-gray-800">
                            <div>
                                <p className="font-medium text-white">{t('settings.ai_voice')}</p>
                                <p className="text-sm text-gray-400 mt-0.5">{t('settings.ai_voice_sub')}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={aiVoice}
                                    onChange={(e) => setAiVoice(e.target.checked)}
                                />
                                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    </div>

                    <div className="pt-8 flex items-center justify-between gap-4">
                        <div className="flex flex-col sm:flex-row gap-4 flex-1">
                            <Button onClick={handleSave} disabled={loading} className="flex-1 h-12 relative overflow-hidden">
                                {loading ? "Saving..." : t('settings.save')}
                                {showSuccess && (
                                    <div className="absolute inset-0 bg-green-500 flex items-center justify-center animate-in fade-in zoom-in">
                                        <CheckCircle2 className="h-5 w-5 mr-2" /> Updated!
                                    </div>
                                )}
                            </Button>
                            <button
                                onClick={handleLogout}
                                className="px-6 h-12 rounded-xl text-red-500 border border-red-500/20 hover:bg-red-500/10 transition-all font-medium flex items-center justify-center gap-2"
                            >
                                <LogOut className="h-4 w-4" /> {t('settings.logout')}
                            </button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}

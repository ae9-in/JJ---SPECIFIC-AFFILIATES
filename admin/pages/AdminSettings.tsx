import React, { useState, useEffect } from 'react';
import { Save, Eye, EyeOff, CheckCircle, AlertCircle, Key, Lock } from 'lucide-react';

const SETTINGS_KEY = 'jj_admin_razorpay';

interface RazorpaySettings {
    keyId: string;
    keySecret: string;
}

const loadSettings = (): RazorpaySettings => {
    try {
        const saved = localStorage.getItem(SETTINGS_KEY);
        return saved ? JSON.parse(saved) : { keyId: '', keySecret: '' };
    } catch { return { keyId: '', keySecret: '' }; }
};

export const getRazorpayKeyId = (): string => {
    return loadSettings().keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || '';
};

const AdminSettings: React.FC = () => {
    const [settings, setSettings] = useState<RazorpaySettings>(loadSettings);
    const [showSecret, setShowSecret] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        // Also write key directly so paymentService can read it with getItem('RAZORPAY_KEY_ID')
        if (settings.keyId) {
            localStorage.setItem('RAZORPAY_KEY_ID', settings.keyId);
        } else {
            localStorage.removeItem('RAZORPAY_KEY_ID');
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleClear = () => {
        localStorage.removeItem(SETTINGS_KEY);
        localStorage.removeItem('RAZORPAY_KEY_ID');
        setSettings({ keyId: '', keySecret: '' });
    };

    const isTestKey = settings.keyId.startsWith('rzp_test_');
    const isLiveKey = settings.keyId.startsWith('rzp_live_');

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-[#F5F0E1] text-2xl font-bold tracking-tight">Settings</h1>
                <p className="text-[#E6D5B8]/30 text-xs tracking-widest uppercase mt-1">Payment Gateway Configuration</p>
                <div className="h-px bg-gradient-to-r from-[#C5A059]/20 to-transparent mt-4" />
            </div>

            <div className="max-w-xl space-y-6">
                {/* Razorpay Card */}
                <div className="bg-[#120202] border border-[#C5A059]/10 rounded-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#C5A059]/10 flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#C5A059]/10 rounded-sm flex items-center justify-center">
                            <Key size={14} className="text-[#C5A059]" />
                        </div>
                        <div>
                            <h2 className="text-[#F5F0E1] text-sm font-semibold">Razorpay Credentials</h2>
                            <p className="text-[#E6D5B8]/30 text-xs">Stored locally in browser. Key ID is used in checkout.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSave} className="p-6 space-y-5">
                        {/* Key ID */}
                        <div>
                            <label className="block text-[#E6D5B8]/50 text-xs tracking-[0.2em] uppercase mb-2">
                                Razorpay Key ID
                            </label>
                            <input
                                type="text"
                                value={settings.keyId}
                                onChange={e => setSettings(s => ({ ...s, keyId: e.target.value }))}
                                placeholder="rzp_test_xxxxxxxxxxxxxxxxxx"
                                className="w-full bg-[#1A0303] border border-[#C5A059]/15 text-[#F5F0E1] placeholder-[#E6D5B8]/15 rounded-sm px-4 py-3 text-sm font-mono focus:outline-none focus:border-[#C5A059]/50 transition-colors"
                            />
                            {/* Key type indicator */}
                            {settings.keyId && (
                                <div className={`flex items-center gap-1.5 mt-2 text-xs ${isTestKey ? 'text-amber-400' : isLiveKey ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {isTestKey || isLiveKey
                                        ? <CheckCircle size={12} />
                                        : <AlertCircle size={12} />}
                                    {isTestKey ? 'Test mode key' : isLiveKey ? 'Live key — real payments' : 'Invalid format (must start with rzp_test_ or rzp_live_)'}
                                </div>
                            )}
                        </div>

                        {/* Key Secret */}
                        <div>
                            <label className="block text-[#E6D5B8]/50 text-xs tracking-[0.2em] uppercase mb-2 flex items-center gap-2">
                                <Lock size={10} />
                                Key Secret
                                <span className="text-[#E6D5B8]/20 normal-case tracking-normal">(server-side reference only)</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showSecret ? 'text' : 'password'}
                                    value={settings.keySecret}
                                    onChange={e => setSettings(s => ({ ...s, keySecret: e.target.value }))}
                                    placeholder="your secret key"
                                    className="w-full bg-[#1A0303] border border-[#C5A059]/15 text-[#F5F0E1] placeholder-[#E6D5B8]/15 rounded-sm px-4 py-3 pr-12 text-sm font-mono focus:outline-none focus:border-[#C5A059]/50 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowSecret(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#E6D5B8]/30 hover:text-[#C5A059] transition-colors"
                                >
                                    {showSecret ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                            </div>
                            <p className="mt-2 text-[#E6D5B8]/25 text-xs">
                                The secret is stored locally for reference. To use it in Edge Functions, run:<br />
                                <code className="text-[#C5A059]/60 font-mono">supabase secrets set RAZORPAY_KEY_SECRET=your_secret</code>
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="submit"
                                className="flex items-center gap-2 bg-gradient-to-r from-[#8e6c27] to-[#cf9e42] text-[#1A0303] font-bold px-6 py-2.5 rounded-sm text-xs tracking-widest uppercase hover:opacity-90 transition-opacity"
                            >
                                {saved ? <CheckCircle size={14} /> : <Save size={14} />}
                                {saved ? 'Saved!' : 'Save Settings'}
                            </button>
                            <button
                                type="button"
                                onClick={handleClear}
                                className="text-[#E6D5B8]/30 hover:text-red-400 text-xs tracking-wide transition-colors px-4 py-2.5"
                            >
                                Clear
                            </button>
                        </div>
                    </form>
                </div>

                {/* Info box */}
                <div className="bg-[#C5A059]/5 border border-[#C5A059]/15 rounded-sm p-4 text-xs text-[#E6D5B8]/50 space-y-1 leading-relaxed">
                    <p className="text-[#C5A059] font-semibold mb-2">How this works</p>
                    <p>• <strong className="text-[#E6D5B8]/60">Key ID</strong> — used directly in the checkout widget (Razorpay public key).</p>
                    <p>• <strong className="text-[#E6D5B8]/60">Secret</strong> — must be deployed to Supabase secrets for the <code className="text-[#C5A059]/70">create-payment</code> Edge Function.</p>
                    <p>• Settings are saved to browser localStorage and loaded on next visit.</p>
                </div>
            </div>
        </div>
    );
};

export default AdminSettings;

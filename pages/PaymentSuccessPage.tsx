import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle, ArrowRight, List } from 'lucide-react';

interface LastPayment {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
    amount: number;       // in paise
    timestamp: string;
}

const PaymentSuccessPage: React.FC = () => {
    const navigate = useNavigate();

    let payment: LastPayment | null = null;
    try {
        const raw = localStorage.getItem('lastPayment');
        if (raw) payment = JSON.parse(raw);
    } catch {
        payment = null;
    }

    // ── No payment data ─────────────────────────────────────────────────────────
    if (!payment) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center px-6 py-20">
                <div className="bg-[#120202] border border-[#C5A059]/15 rounded-sm p-12 max-w-md w-full text-center">
                    <div className="w-16 h-16 bg-red-900/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <AlertCircle size={28} className="text-red-400" />
                    </div>
                    <h2 className="text-[#F5F0E1] text-xl font-bold mb-2">No Payment Found</h2>
                    <p className="text-[#E6D5B8]/40 text-sm mb-8">
                        We couldn't find a recent payment record in this browser.
                    </p>
                    <button
                        onClick={() => navigate('/catalog')}
                        className="w-full bg-gradient-to-r from-[#8e6c27] to-[#cf9e42] text-[#1A0303] font-bold py-3 rounded-sm text-xs tracking-widest uppercase hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                    >
                        Go to Catalog <ArrowRight size={14} />
                    </button>
                </div>
            </div>
        );
    }

    // ── Success state ───────────────────────────────────────────────────────────
    const amountInRupees = (payment.amount / 100).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    });
    const dateStr = new Date(payment.timestamp).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-6 py-20">
            {/* Background glow */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-emerald-500/3 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-lg">
                <div className="bg-[#120202] border border-[#C5A059]/15 rounded-sm shadow-2xl overflow-hidden">
                    {/* Gold top bar */}
                    <div className="h-1 bg-gradient-to-r from-[#8e6c27] via-[#cf9e42] to-[#8e6c27]" />

                    <div className="p-10 text-center">
                        {/* Icon */}
                        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle size={36} className="text-emerald-400" />
                        </div>

                        <h1 className="text-[#F5F0E1] text-2xl font-bold tracking-tight mb-1">
                            Payment Successful
                        </h1>
                        <p className="text-[#E6D5B8]/30 text-xs tracking-[0.2em] uppercase mb-8">
                            Jaya Janardhana
                        </p>

                        <div className="h-px bg-gradient-to-r from-transparent via-[#C5A059]/20 to-transparent mb-8" />

                        {/* Amount */}
                        <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-sm py-4 mb-8">
                            <p className="text-[#E6D5B8]/40 text-xs tracking-widest uppercase mb-1">Amount Paid</p>
                            <p className="text-emerald-400 text-3xl font-bold">{amountInRupees}</p>
                        </div>

                        {/* Details */}
                        <div className="space-y-3 text-left mb-8">
                            {[
                                { label: 'Payment ID', value: payment.razorpay_payment_id },
                                { label: 'Order ID', value: payment.razorpay_order_id },
                                { label: 'Date & Time', value: dateStr },
                            ].map(({ label, value }) => (
                                <div key={label} className="flex justify-between items-start gap-4 py-2 border-b border-[#C5A059]/5">
                                    <span className="text-[#E6D5B8]/40 text-xs tracking-widest uppercase flex-shrink-0">{label}</span>
                                    <span className="text-[#F5F0E1] text-xs font-mono text-right break-all">{value}</span>
                                </div>
                            ))}
                        </div>

                        {/* CTAs */}
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={() => navigate('/order-history')}
                                className="w-full bg-gradient-to-r from-[#8e6c27] to-[#cf9e42] text-[#1A0303] font-bold py-3 rounded-sm text-xs tracking-widest uppercase hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                            >
                                <List size={14} />
                                View Orders
                            </button>
                            <button
                                onClick={() => navigate('/catalog')}
                                className="w-full text-[#E6D5B8]/40 hover:text-[#C5A059] text-xs tracking-widest uppercase py-2 transition-colors"
                            >
                                Back to Catalog
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccessPage;

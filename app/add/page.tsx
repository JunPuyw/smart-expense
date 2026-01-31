'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Expense, Category } from '../types';
import { addExpense, getCategories } from '../lib/storage';
import {
    X,
    Calendar as CalendarIcon,
    Tag,
    Wallet,
    FileText,
    Check,
    Plus,
    AlertCircle,
} from 'lucide-react';

interface ExpenseFormProps {
    onUpdate?: () => void;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
    onUpdate,
}) => {
    const router = useRouter();

    const [categories, setCategories] = useState<Category[]>([]);
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [date, setDate] = useState(
        new Date().toISOString().split('T')[0]
    );
    const [note, setNote] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const cats = getCategories();
        setCategories(cats);
        if (cats.length > 0) setCategoryId(cats[0].id);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        const numAmount = Number(amount);

        if (!amount || numAmount <= 0) {
            setError('Vui lòng nhập số tiền hợp lệ (> 0)');
            return;
        }

        if (!categoryId) {
            setError('Vui lòng chọn danh mục');
            return;
        }

        const newExpense: Expense = {
            id: crypto.randomUUID(),
            amount: numAmount,
            categoryId,
            date,
            note: note.trim(),
        };

        addExpense(newExpense);

        onUpdate?.();

        router.push('/'); // 👈 thay navigate('/')
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-800">
                    Thêm giao dịch
                </h2>
                <button
                    onClick={() => router.back()}
                    className="p-2 text-slate-400 hover:text-slate-600"
                >
                    <X size={24} />
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2 text-sm border border-red-100">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Amount */}
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Wallet
                            size={20}
                            className="text-slate-400 group-focus-within:text-blue-500"
                        />
                    </div>
                    <input
                        type="number"
                        placeholder="0"
                        required
                        className="block w-full pl-12 pr-12 py-5 bg-white border border-slate-200 rounded-2xl text-3xl font-bold"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                    />
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <span className="text-slate-400 font-bold text-xl">
                            ₫
                        </span>
                    </div>
                </div>

                {/* Category */}
                <div className="space-y-2">
                    <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            <Tag size={12} /> Danh mục
                        </label>
                        <Link
                            href="/categories"
                            className="text-[10px] font-bold text-blue-600 flex items-center gap-0.5 hover:underline uppercase"
                        >
                            <Plus size={10} /> Quản lý
                        </Link>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setCategoryId(cat.id)}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all relative ${categoryId === cat.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-slate-100 bg-white'
                                    }`}
                            >
                                <span className="text-xl mb-1">{cat.icon}</span>
                                <span
                                    className={`text-[10px] text-center font-medium ${categoryId === cat.id
                                        ? 'text-blue-600'
                                        : 'text-slate-500'
                                        }`}
                                >
                                    {cat.name}
                                </span>

                                {categoryId === cat.id && (
                                    <div className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full p-0.5 border-2 border-white">
                                        <Check size={8} />
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Date */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 ml-1">
                        <CalendarIcon size={12} /> Ngày chi
                    </label>
                    <input
                        type="date"
                        required
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>

                {/* Note */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 ml-1">
                        <FileText size={12} /> Ghi chú
                    </label>
                    <textarea
                        rows={2}
                        placeholder="Bữa trưa, mua sắm..."
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl resize-none"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95"
                >
                    Lưu giao dịch
                </button>
            </form>
        </div>
    );
};

export default ExpenseForm;

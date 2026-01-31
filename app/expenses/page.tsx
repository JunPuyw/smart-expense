'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Expense, Category } from '../types';
import { getCategories } from '../lib/storage';
import {
    Trash2,
    Search,
    Filter,
    CalendarDays,
} from 'lucide-react';

interface ExpenseListProps {
    expenses?: Expense[];
    onDelete: (id: string) => void;
}

const ExpenseList: React.FC<ExpenseListProps> = ({
    expenses = [],
    onDelete,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] =
        useState<string | null>(null);
    const [selectedMonth, setSelectedMonth] = useState(
        new Date().toISOString().substring(0, 7)
    );
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        setCategories(getCategories());
    }, []);

    const filteredExpenses = useMemo(() => {
        return expenses.filter((e) => {
            const category = categories.find(
                (c) => c.id === e.categoryId
            );

            const matchesSearch =
                e.note?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                category?.name
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());

            const matchesCategory =
                !selectedCategoryId || e.categoryId === selectedCategoryId;

            const matchesMonth = e.date.startsWith(selectedMonth);

            return matchesSearch && matchesCategory && matchesMonth;
        });
    }, [
        expenses,
        searchTerm,
        selectedCategoryId,
        selectedMonth,
        categories,
    ]);

    const groupedByDate = useMemo(() => {
        const groups: Record<string, Expense[]> = {};

        filteredExpenses.forEach((exp) => {
            if (!groups[exp.date]) groups[exp.date] = [];
            groups[exp.date].push(exp);
        });

        return Object.entries(groups).sort((a, b) =>
            b[0].localeCompare(a[0])
        );
    }, [filteredExpenses]);

    const getCategoryData = (catId: string) => {
        return (
            categories.find((c) => c.id === catId) || {
                name: 'Khác',
                icon: '❓',
                color: '#94a3b8',
            }
        );
    };

    const totalFiltered = filteredExpenses.reduce(
        (sum, e) => sum + e.amount,
        0
    );

    return (
        <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 md:p-6 rounded-3xl border border-slate-100 shadow-sm">
                <div>
                    <h2 className="text-2xl font-black text-slate-800">
                        Lịch sử giao dịch
                    </h2>
                    <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">
                        Tổng cộng:{' '}
                        {totalFiltered.toLocaleString('vi-VN')} ₫
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="relative w-full sm:w-64">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="relative w-full sm:w-auto">
                        <CalendarDays
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500"
                        />
                        <input
                            type="month"
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Category Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                <button
                    onClick={() => setSelectedCategoryId(null)}
                    className={`px-4 py-2 rounded-full border text-xs font-bold transition-all ${!selectedCategoryId
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white border-slate-200 text-slate-500'
                        }`}
                >
                    Tất cả
                </button>

                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold transition-all ${selectedCategoryId === cat.id
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-white border-slate-200 text-slate-500'
                            }`}
                    >
                        <span>{cat.icon}</span>
                        <span>{cat.name}</span>
                    </button>
                ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full">
                    <tbody>
                        {filteredExpenses.length === 0 && (
                            <tr>
                                <td className="py-20 text-center text-slate-300 font-medium">
                                    Không tìm thấy giao dịch nào
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile View */}
            <div className="md:hidden space-y-4">
                {groupedByDate.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-slate-300">
                        <Filter size={48} className="opacity-20 mb-4" />
                        <p className="text-sm font-bold uppercase tracking-widest">
                            Không có dữ liệu
                        </p>
                    </div>
                ) : (
                    groupedByDate.map(([date, items]) => (
                        <div key={date} className="space-y-2">
                            {items.map((expense) => {
                                const cat = getCategoryData(expense.categoryId);
                                return (
                                    <div
                                        key={expense.id}
                                        className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-3"
                                    >
                                        <div
                                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                                            style={{
                                                backgroundColor: `${cat.color}15`,
                                                color: cat.color,
                                            }}
                                        >
                                            {cat.icon}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm truncate">
                                                {cat.name}
                                            </p>
                                            {expense.note && (
                                                <p className="text-[11px] text-slate-400 truncate italic">
                                                    {expense.note}
                                                </p>
                                            )}
                                        </div>

                                        <p className="font-bold text-sm">
                                            -{expense.amount.toLocaleString('vi-VN')} ₫
                                        </p>

                                        <button
                                            onClick={() => onDelete(expense.id)}
                                            className="text-slate-300 hover:text-red-500"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ExpenseList;

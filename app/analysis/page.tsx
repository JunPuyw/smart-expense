'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Expense, Category } from '../types';
import { getCategories } from '../lib/storage';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from 'recharts';
import {
    TrendingUp,
    TrendingDown,
    Target,
    Zap,
    ChevronLeft,
    ChevronRight,
    Award,
    AlertTriangle,
} from 'lucide-react';

interface AnalysisProps {
    expenses?: Expense[];
}

const Analysis: React.FC<AnalysisProps> = ({ expenses = [] }) => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedMonth, setSelectedMonth] = useState(
        new Date().toISOString().substring(0, 7)
    );

    useEffect(() => {
        setCategories(getCategories());
    }, []);

    const changeMonth = (offset: number) => {
        const date = new Date(`${selectedMonth}-01`);
        date.setMonth(date.getMonth() + offset);
        setSelectedMonth(date.toISOString().substring(0, 7));
    };

    const monthLabel = useMemo(() => {
        const [year, month] = selectedMonth.split('-');
        return `Tháng ${month}/${year}`;
    }, [selectedMonth]);

    const currentMonthExpenses = useMemo(
        () => expenses.filter((e) => e.date.startsWith(selectedMonth)),
        [expenses, selectedMonth]
    );

    const prevMonth = useMemo(() => {
        const date = new Date(`${selectedMonth}-01`);
        date.setMonth(date.getMonth() - 1);
        return date.toISOString().substring(0, 7);
    }, [selectedMonth]);

    const prevMonthExpenses = useMemo(
        () => expenses.filter((e) => e.date.startsWith(prevMonth)),
        [expenses, prevMonth]
    );

    const totalCurrent = currentMonthExpenses.reduce(
        (sum, e) => sum + e.amount,
        0
    );
    const totalPrev = prevMonthExpenses.reduce(
        (sum, e) => sum + e.amount,
        0
    );

    const diffPercent =
        totalPrev === 0
            ? 0
            : Math.round(((totalCurrent - totalPrev) / totalPrev) * 100);

    const categoryChartData = useMemo(() => {
        return categories
            .map((cat) => {
                const value = currentMonthExpenses
                    .filter((e) => e.categoryId === cat.id)
                    .reduce((sum, e) => sum + e.amount, 0);

                return {
                    name: cat.name,
                    value,
                    color: cat.color,
                    icon: cat.icon,
                };
            })
            .filter((d) => d.value > 0)
            .sort((a, b) => b.value - a.value);
    }, [categories, currentMonthExpenses]);

    const trendData = useMemo(() => {
        const [year, month] = selectedMonth.split('-').map(Number);
        const daysInMonth = new Date(year, month, 0).getDate();

        return Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const dateStr = `${selectedMonth}-${day.toString().padStart(2, '0')}`;
            const amount = currentMonthExpenses
                .filter((e) => e.date === dateStr)
                .reduce((sum, e) => sum + e.amount, 0);

            return { day, amount };
        });
    }, [selectedMonth, currentMonthExpenses]);

    const topCategory = categoryChartData[0];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-800">
                        Phân tích chi tiêu
                    </h2>
                    <p className="text-slate-400 font-medium uppercase tracking-widest text-xs mt-1">
                        Dữ liệu chi tiết định kỳ
                    </p>
                </div>

                <div className="flex items-center bg-white p-1 rounded-2xl border border-slate-200 shadow-sm w-fit">
                    <button
                        onClick={() => changeMonth(-1)}
                        className="p-3 hover:bg-slate-50 rounded-xl"
                    >
                        <ChevronLeft size={20} className="text-slate-400" />
                    </button>

                    <span className="px-6 font-bold text-slate-700 uppercase tracking-wider text-sm">
                        {monthLabel}
                    </span>

                    <button
                        onClick={() => changeMonth(1)}
                        className="p-3 hover:bg-slate-50 rounded-xl"
                    >
                        <ChevronRight size={20} className="text-slate-400" />
                    </button>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Total Comparison */}
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">
                        Tổng chi tiêu tháng này
                    </p>

                    <h3 className="text-4xl font-black text-slate-800 mb-6">
                        {totalCurrent.toLocaleString('vi-VN')} ₫
                    </h3>

                    <div className="flex justify-between items-center text-sm font-bold">
                        <span className="text-slate-400 uppercase tracking-wider text-[10px]">
                            So với tháng trước
                        </span>
                        <span
                            className={
                                diffPercent <= 0 ? 'text-emerald-500' : 'text-red-500'
                            }
                        >
                            {diffPercent <= 0 ? '-' : '+'}
                            {Math.abs(diffPercent)}%
                        </span>
                    </div>
                </div>

                {/* Trend Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                    <h4 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 mb-6">
                        <Zap size={14} className="text-yellow-500" /> Xu hướng chi tiêu
                    </h4>

                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#f1f5f9"
                                />
                                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                                <YAxis hide />
                                <Tooltip
                                // formatter={(v: number) =>
                                //     `${v.toLocaleString('vi-VN')} ₫`
                                // }
                                />
                                <Area
                                    type="monotone"
                                    dataKey="amount"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    fill="url(#colorAmt)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Donut Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                    <h4 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 mb-6">
                        <Target size={14} className="text-blue-500" /> Cơ cấu chi tiêu
                    </h4>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="h-64">
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={categoryChartData}
                                        dataKey="value"
                                        innerRadius={70}
                                        outerRadius={95}
                                        paddingAngle={5}
                                    >
                                        {categoryChartData.map((d, i) => (
                                            <Cell key={i} fill={d.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="space-y-3 overflow-y-auto">
                            {categoryChartData.map((cat) => (
                                <div
                                    key={cat.name}
                                    className="flex justify-between items-center bg-slate-50 p-3 rounded-xl"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{cat.icon}</span>
                                        <span className="text-xs font-bold">{cat.name}</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-black">
                                            {cat.value.toLocaleString('vi-VN')} ₫
                                        </p>
                                        <p className="text-[10px] text-blue-500 font-bold">
                                            {Math.round(
                                                (cat.value / (totalCurrent || 1)) * 100
                                            )}
                                            %
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Insight */}
                <div className="bg-slate-900 text-white rounded-[2rem] p-8 shadow-xl">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest mb-6 text-slate-400 flex items-center gap-2">
                        <AlertTriangle size={14} className="text-orange-400" /> Ghi chú
                    </h4>

                    {topCategory && (
                        <div>
                            <p className="text-sm text-slate-300 mb-2">
                                Chi tiêu lớn nhất:
                            </p>
                            <div className="bg-white/10 p-4 rounded-2xl">
                                <p className="text-lg font-black">
                                    {topCategory.icon} {topCategory.name}
                                </p>
                                <p className="text-2xl font-black text-blue-400">
                                    {topCategory.value.toLocaleString('vi-VN')} ₫
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Analysis;

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Expense, Category } from './types';
import { getCategories } from './lib/storage';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from 'recharts';
import {
  TrendingUp,
  ArrowDownRight,
  Calendar,
  Activity,
} from 'lucide-react';

interface DashboardProps {
  expenses: Expense[];
}

const Dashboard: React.FC<DashboardProps> = ({ expenses }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const currentMonth = new Date().toISOString().substring(0, 7);

  useEffect(() => {
    setCategories(getCategories());
  }, []);

  const monthExpenses = useMemo(() => {
    if (!expenses || expenses.length === 0) return [];
    return expenses.filter((e) => e.date.startsWith(currentMonth));
  }, [expenses, currentMonth]);

  const total = monthExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  const categoryData = useMemo(() => {
    return categories
      .map((cat) => {
        const value = monthExpenses
          .filter((e) => e.categoryId === cat.id)
          .reduce((acc, curr) => acc + curr.amount, 0);

        return {
          name: cat.name,
          value,
          color: cat.color,
        };
      })
      .filter((c) => c.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [categories, monthExpenses]);

  const last7Days = useMemo(() => {
    if (!expenses || expenses.length === 0) {
      return Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return {
          day: new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(date),
          amount: 0,
        };
      });
    }

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const dateStr = date.toISOString().split('T')[0];

      const dayTotal = expenses
        .filter((e) => e.date === dateStr)
        .reduce((acc, curr) => acc + curr.amount, 0);

      return {
        day: new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(date),
        amount: dayTotal,
      };
    }).reverse();
  }, [expenses]);

  return (
    <div className="space-y-6">
      {/* Hero Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden border border-slate-700">
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em] mb-2">
                Chi tiêu tháng này
              </p>
              <h2 className="text-5xl font-black tracking-tighter">
                {total.toLocaleString('vi-VN')}{' '}
                <span className="text-slate-500 font-medium text-2xl">₫</span>
              </h2>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <div className="bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-2xl text-xs font-bold border border-emerald-500/30 flex items-center gap-2">
                <TrendingUp size={16} />
                QUẢN LÝ THÔNG MINH
              </div>

              <div className="bg-white/10 text-white/80 px-4 py-2 rounded-2xl text-xs font-bold backdrop-blur-md flex items-center gap-2">
                <Calendar size={16} />
                {new Intl.DateTimeFormat('vi-VN', {
                  month: 'long',
                  year: 'numeric',
                }).format(new Date())}
              </div>
            </div>
          </div>

          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="bg-orange-50 w-10 h-10 rounded-xl flex items-center justify-center text-orange-500 mb-3">
              <ArrowDownRight size={22} />
            </div>
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">
              Tb/ngày
            </p>
            <p className="text-2xl font-black text-slate-800">
              {(total / 30).toLocaleString('vi-VN', {
                maximumFractionDigits: 0,
              })}{' '}
              ₫
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="bg-blue-50 w-10 h-10 rounded-xl flex items-center justify-center text-blue-500 mb-3">
              <Activity size={22} />
            </div>
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">
              Số giao dịch
            </p>
            <p className="text-2xl font-black text-slate-800">
              {monthExpenses.length}
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-6 bg-blue-500 rounded-full" />
            Biểu đồ chi phí
          </h3>

          {categoryData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                  // formatter={(v: number) =>
                  //   v.toLocaleString('vi-VN') + ' ₫'
                  // }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-300 italic text-sm">
              Chưa có dữ liệu
            </div>
          )}
        </div>

        {/* Bar */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-6 bg-indigo-500 rounded-full" />
            Xu hướng tuần
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7Days}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <Tooltip
                // formatter={(v: number) =>
                //   v.toLocaleString('vi-VN') + ' ₫'
                // }
                />
                <Bar dataKey="amount" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ListOrdered,
  PieChart,
  PlusCircle,
  Settings,
  Wallet,
} from 'lucide-react';
import "./globals.css";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { path: '/', label: 'Tổng quan', icon: <LayoutDashboard size={20} /> },
    { path: '/expenses', label: 'Lịch sử', icon: <ListOrdered size={20} /> },
    { path: '/analysis', label: 'Phân tích', icon: <PieChart size={20} /> },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <html lang="vi">
      <body className="bg-slate-50 text-slate-900">
        <div className="flex min-h-screen">
          {/* Desktop Sidebar */}
          <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white sticky top-0 h-screen shadow-xl">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-blue-600 p-2 rounded-xl">
                  <Wallet size={24} />
                </div>
                <h1 className="text-xl font-black tracking-tighter">
                  SmartExpense
                </h1>
              </div>

              <nav className="space-y-2">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive(item.path)
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                  >
                    {item.icon}
                    <span className="font-semibold text-sm">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="mt-auto p-6 border-t border-white/5">
              <Link
                href="/categories"
                className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white transition-colors"
              >
                <Settings size={20} />
                <span className="font-semibold text-sm">Danh mục</span>
              </Link>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Mobile Header */}
            <header className="md:hidden sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 p-4">
              <div className="flex justify-between items-center max-w-md mx-auto">
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  SmartExpense
                </h1>
                <Link
                  href="/categories"
                  className="text-slate-500 hover:bg-slate-100 p-2 rounded-full transition-colors"
                >
                  <Settings size={20} />
                </Link>
              </div>
            </header>

            {/* Page content */}
            <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto">
              <div className="max-w-6xl mx-auto">{children}</div>
              <div className="h-20 md:hidden" />
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-3 flex justify-between items-center shadow-[0_-10px_20px_rgba(0,0,0,0.05)] z-50">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex flex-col items-center gap-1 transition-all ${isActive(item.path)
                    ? 'text-blue-600 font-semibold'
                    : 'text-slate-400'
                    }`}
                >
                  {item.icon}
                  <span className="text-[10px] uppercase tracking-wider">
                    {item.label}
                  </span>
                </Link>
              ))}

              <Link
                href="/add"
                className="bg-blue-600 text-white p-3 rounded-full -mt-10 shadow-lg shadow-blue-200 hover:scale-110 active:scale-95 transition-all"
              >
                <PlusCircle size={28} />
              </Link>
            </nav>
          </div>

          {/* Desktop Quick Add */}
          <Link
            href="/add"
            className="hidden md:flex fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-2xl shadow-2xl shadow-blue-500/40 hover:scale-110 active:scale-95 transition-all z-50 items-center gap-2 pr-6"
          >
            <PlusCircle size={24} />
            <span className="font-bold">Thêm chi tiêu</span>
          </Link>
        </div>
      </body>
    </html>
  );
}

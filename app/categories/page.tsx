'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Category } from '../types';
import {
    addCategory,
    getCategories,
    deleteCategory,
} from '../lib/storage';
import {
    X,
    Plus,
    Palette,
    Smile,
    Trash2,
    AlertCircle,
} from 'lucide-react';

interface CategoryManagerProps {
    onUpdate: () => void;
}

const PRESET_COLORS = [
    '#f87171',
    '#60a5fa',
    '#fbbf24',
    '#34d399',
    '#a78bfa',
    '#f472b6',
    '#818cf8',
    '#94a3b8',
    '#0ea5e9',
    '#10b981',
];

const PRESET_ICONS = [
    '💰',
    '🍔',
    '🚌',
    '🛒',
    '🏠',
    '🎭',
    '💊',
    '📚',
    '💡',
    '🎁',
    '🐶',
    '✈️',
    '💻',
    '🏋️',
    '🎨',
];

export default function CategoryManager({
    onUpdate,
}: CategoryManagerProps) {
    const router = useRouter();

    const [categories, setCategories] = useState<Category[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [name, setName] = useState('');
    const [icon, setIcon] = useState('💰');
    const [color, setColor] = useState('#3b82f6');
    const [error, setError] = useState<string | null>(null);

    // ✅ load localStorage đúng cách
    useEffect(() => {
        setCategories(getCategories());
    }, []);

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!name.trim()) {
            setError('Vui lòng nhập tên danh mục');
            return;
        }

        try {
            const newCat: Category = {
                id: `custom-${crypto.randomUUID()}`,
                name: name.trim(),
                icon,
                color,
            };

            const updated = addCategory(newCat);
            setCategories(updated);
            setName('');
            setIsAdding(false);
            onUpdate();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleDelete = (id: string) => {
        setError(null);
        try {
            const updated = deleteCategory(id);
            setCategories(updated);
            onUpdate();
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">
                    Quản lý danh mục
                </h2>
                <button
                    onClick={() => router.back()}
                    className="p-2 text-slate-400 hover:text-slate-600"
                >
                    <X size={24} />
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2 text-xs border border-red-100">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            {/* Add form */}
            {isAdding ? (
                <form
                    onSubmit={handleAdd}
                    className="bg-white p-5 rounded-3xl border border-blue-100 shadow-sm space-y-4"
                >
                    <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Tên danh mục
                        </label>
                        <input
                            autoFocus
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                            placeholder="VD: Tiền thuê nhà"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <Smile size={12} /> Biểu tượng
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {PRESET_ICONS.map((i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setIcon(i)}
                                    className={`w-10 h-10 flex items-center justify-center rounded-xl text-lg transition-all ${icon === i
                                        ? 'bg-blue-600 text-white scale-110'
                                        : 'bg-slate-50 hover:bg-slate-100'
                                        }`}
                                >
                                    {i}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <Palette size={12} /> Màu sắc
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {PRESET_COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setColor(c)}
                                    className={`w-8 h-8 rounded-full ${color === c ? 'ring-2 ring-offset-2 ring-slate-400' : ''
                                        }`}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="flex-1 py-3 text-slate-400 font-bold text-sm"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold"
                        >
                            Lưu
                        </button>
                    </div>
                </form>
            ) : (
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-full py-5 border-2 border-dashed border-slate-200 rounded-3xl flex items-center justify-center gap-2 text-slate-400 hover:text-blue-500"
                >
                    <Plus size={20} />
                    <span className="font-bold text-sm">
                        Thêm danh mục mới
                    </span>
                </button>
            )}

            {/* List */}
            <div className="grid gap-2">
                {categories.map((cat) => (
                    <div
                        key={cat.id}
                        className="bg-white p-3 rounded-2xl border border-slate-100 flex items-center justify-between"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                                style={{
                                    backgroundColor: `${cat.color}15`,
                                    color: cat.color,
                                }}
                            >
                                {cat.icon}
                            </div>
                            <span className="font-bold text-slate-700 text-sm">
                                {cat.name}
                            </span>
                        </div>

                        <button
                            onClick={() => handleDelete(cat.id)}
                            className="p-2 text-slate-300 hover:text-red-500"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

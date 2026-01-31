
import { Expense, Category } from '../types';

const EXPENSES_KEY = 'smart_expense_v2_data';
const CATEGORIES_KEY = 'smart_expense_v2_categories';

export const DEFAULT_CATEGORIES: Category[] = [
    { id: 'cat-food', name: 'Ăn uống', icon: '🍴', color: '#f87171' },
    { id: 'cat-transport', name: 'Di chuyển', icon: '🚗', color: '#60a5fa' },
    { id: 'cat-shopping', name: 'Mua sắm', icon: '🛍️', color: '#fbbf24' },
    { id: 'cat-housing', name: 'Nhà cửa', icon: '🏠', color: '#34d399' },
    { id: 'cat-entertainment', name: 'Giải trí', icon: '🎬', color: '#a78bfa' },
    { id: 'cat-health', name: 'Sức khỏe', icon: '🏥', color: '#f472b6' },
    { id: 'cat-education', name: 'Giáo dục', icon: '🎓', color: '#818cf8' },
    { id: 'cat-other', name: 'Khác', icon: '✨', color: '#94a3b8' },
];

const safeParse = <T>(key: string, defaultValue: T): T => {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.error(`Error parsing ${key} from storage`, e);
        return defaultValue;
    }
};

export const getExpenses = (): Expense[] => safeParse(EXPENSES_KEY, []);
export const saveExpenses = (expenses: Expense[]): void => localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));

export const getCategories = (): Category[] => safeParse(CATEGORIES_KEY, DEFAULT_CATEGORIES);
export const saveCategories = (categories: Category[]): void => localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));

export const addExpense = (expense: Expense): Expense[] => {
    const updated = [expense, ...getExpenses()];
    saveExpenses(updated);
    return updated;
};

export const deleteExpense = (id: string): Expense[] => {
    const updated = getExpenses().filter(e => e.id !== id);
    saveExpenses(updated);
    return updated;
};

export const addCategory = (category: Category): Category[] => {
    const current = getCategories();
    if (current.some(c => c.name.toLowerCase() === category.name.toLowerCase())) {
        throw new Error('Tên danh mục đã tồn tại');
    }
    const updated = [...current, category];
    saveCategories(updated);
    return updated;
};

export const deleteCategory = (id: string): Category[] => {
    const expenses = getExpenses();
    if (expenses.some(e => e.categoryId === id)) {
        throw new Error('Không thể xóa danh mục đang có giao dịch');
    }
    const updated = getCategories().filter(c => c.id !== id);
    saveCategories(updated);
    return updated;
};

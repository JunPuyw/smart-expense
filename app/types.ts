
export interface Expense {
    id: string;
    amount: number;
    categoryId: string;
    date: string;
    note?: string;
}

export interface Category {
    id: string;
    name: string;
    icon: string;
    color: string;
}

export interface AppContextType {
    expenses: Expense[];
    categories: Category[];
    loading: boolean;
    addExpense: (expense: Expense) => Promise<void>;
    deleteExpense: (id: string) => Promise<void>;
    addCategory: (category: Category) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;
    refreshData: () => Promise<void>;
}

export type Profile = {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    dob: string | null;
    ai_voice_enabled: boolean;
    updated_at: string;
};

export type Category = {
    id: string;
    user_id: string;
    name: string;
    type: 'income' | 'expense';
    icon: string | null;
    created_at: string;
};

export type Transaction = {
    id: string;
    user_id: string;
    amount: number;
    description: string;
    type: 'income' | 'expense';
    category_id: string | null;
    transaction_date: string;
    created_at: string;
    categories?: Category;
};

export type Budget = {
    id: string;
    user_id: string;
    category_id: string;
    amount: number;
    created_at: string;
    categories?: Category;
};

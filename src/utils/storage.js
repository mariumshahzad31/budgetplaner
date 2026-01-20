import { supabase, isSupabaseConfigured } from '../lib/supabase';

// Local storage keys used as fallback when Supabase is not configured
const STORAGE_KEYS = {
  TRANSACTIONS: 'wedding_transactions',
  BUDGET: 'wedding_budget',
};

// --- Local helpers ---
const localGetTransactions = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting transactions (local):', error);
    return [];
  }
};

const localSaveTransactions = (transactions) => {
  try {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch (error) {
    console.error('Error saving transactions (local):', error);
  }
};

const localGetBudget = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.BUDGET);
    return data ? parseFloat(data) : 0;
  } catch (error) {
    console.error('Error getting total budget (local):', error);
    return 0;
  }
};

const localSetBudget = (budget) => {
  try {
    localStorage.setItem(STORAGE_KEYS.BUDGET, budget.toString());
  } catch (error) {
    console.error('Error saving total budget (local):', error);
  }
};

// --- Supabase-backed operations (async) with local fallback ---
const getCurrentUserId = async () => {
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.user?.id || null;
  } catch (err) {
    return null;
  }
};

export const fetchTransactions = async () => {
  if (isSupabaseConfigured()) {
    try {
      const userId = await getCurrentUserId();
      if (!userId) return [];
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Supabase fetchTransactions error:', error);
      return localGetTransactions();
    }
  }
  return localGetTransactions();
};

export const upsertTransaction = async (tx) => {
  if (isSupabaseConfigured()) {
    try {
      const userId = await getCurrentUserId();
      if (!userId) throw new Error('Not authenticated');
      const payload = { ...tx, user_id: userId };
      // Ensure id exists for upsert
      if (!payload.id) payload.id = Date.now().toString();
      const { data, error } = await supabase.from('transactions').upsert(payload, { returning: 'representation' });
      if (error) throw error;
      return data?.[0] || null;
    } catch (error) {
      console.error('Supabase upsertTransaction error:', error);
      // Fallback to local
    }
  }
  // Local fallback: append or replace
  const txs = localGetTransactions();
  const exists = txs.findIndex(t => t.id === tx.id);
  if (exists >= 0) txs[exists] = { ...txs[exists], ...tx };
  else txs.push({ ...tx, id: tx.id || Date.now().toString() });
  localSaveTransactions(txs);
  return txs.find(t => t.id === (tx.id || txs[txs.length - 1].id));
};

export const deleteTransaction = async (id) => {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('transactions').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Supabase deleteTransaction error:', error);
    }
  }
  const txs = localGetTransactions().filter(t => t.id !== id);
  localSaveTransactions(txs);
  return true;
};

export const getTotalBudget = async () => {
  if (isSupabaseConfigured()) {
    try {
      const userId = await getCurrentUserId();
      if (!userId) return 0;
      const { data, error } = await supabase.from('budgets').select('total').eq('user_id', userId).single();
      if (error && error.code !== 'PGRST116') throw error;
      return data?.total ?? localGetBudget();
    } catch (error) {
      console.error('Supabase getTotalBudget error:', error);
      return localGetBudget();
    }
  }
  return localGetBudget();
};

export const saveTotalBudget = async (budget) => {
  if (isSupabaseConfigured()) {
    try {
      const userId = await getCurrentUserId();
      if (!userId) throw new Error('Not authenticated');
      const payload = { user_id: userId, total: Number(budget) };
      const { error } = await supabase.from('budgets').upsert(payload, { onConflict: 'user_id' });
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Supabase saveTotalBudget error:', error);
    }
  }
  localSetBudget(budget);
  return true;
};

// Calculate budget metrics (fixed logic)
export const calculateBudgetMetrics = (transactions, totalBudget) => {
  const toNumber = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + toNumber(t.amount), 0);

  const expenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + toNumber(t.amount), 0);

  const remaining = toNumber(totalBudget) + income - expenses;
  const savingsPercentage = toNumber(totalBudget) > 0
    ? (remaining / toNumber(totalBudget)) * 100
    : 0;

  return {
    totalBudget: toNumber(totalBudget),
    income,
    expenses,
    remaining, // allow negatives to surface
    savingsPercentage: Math.max(-Infinity, Math.min(100, Number(savingsPercentage.toFixed(2)))),
  };
};

// Get transactions by category (pure sync helper)
export const getTransactionsByCategory = (transactions) => {
  const categories = {};
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const category = t.category || 'Other';
      categories[category] = (categories[category] || 0) + Number(t.amount || 0);
    });
  return categories;
};

// Get monthly summary (pure sync helper)
export const getMonthlySummary = (transactions) => {
  const monthly = {};
  transactions.forEach(t => {
    const date = new Date(t.date);
    if (Number.isNaN(date.getTime())) return;
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!monthly[monthKey]) {
      monthly[monthKey] = { income: 0, expenses: 0 };
    }
    if (t.type === 'income') {
      monthly[monthKey].income += Number(t.amount || 0);
    } else {
      monthly[monthKey].expenses += Number(t.amount || 0);
    }
  });
  return monthly;
};

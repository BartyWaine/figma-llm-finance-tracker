import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

export default function App() {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    description: "",
    amount: "",
    type: "expense",
    category_id: ""
  });
  const [insight, setInsight] = useState("");

  async function loadData() {
    try {
      const [catsRes, txsRes] = await Promise.all([
        fetch(`${API_BASE}/categories`),
        fetch(`${API_BASE}/transactions`)
      ]);
      
      if (catsRes.ok && txsRes.ok) {
        const cats = await catsRes.json();
        const txs = await txsRes.json();
        setCategories(cats);
        setTransactions(txs);
      } else {
        console.error('Failed to load data');
        // Set fallback categories if backend fails
        setCategories([
          {id: 1, name: "Food & Dining"},
          {id: 2, name: "Transportation"},
          {id: 3, name: "Shopping"},
          {id: 4, name: "Entertainment"},
          {id: 5, name: "Bills & Utilities"},
          {id: 6, name: "Healthcare"},
          {id: 7, name: "Salary"},
          {id: 8, name: "Other"}
        ]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      // Set fallback categories
      setCategories([
        {id: 1, name: "Food & Dining"},
        {id: 2, name: "Transportation"},
        {id: 3, name: "Shopping"},
        {id: 4, name: "Entertainment"},
        {id: 5, name: "Bills & Utilities"},
        {id: 6, name: "Healthcare"},
        {id: 7, name: "Salary"},
        {id: 8, name: "Other"}
      ]);
    }
  }

  async function loadInsight() {
    const r = await fetch(`${API_BASE}/insight`);
    const j = await r.json();
    setInsight(j.insight || "");
  }

  useEffect(() => {
    loadData();
    loadInsight();
  }, []);

  const totals = useMemo(() => {
    let income = 0, expense = 0;
    for (const t of transactions) {
      if (t.type === "income") income += t.amount;
      else expense += t.amount;
    }
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.description) {
      alert('Please fill in description and amount');
      return;
    }
    try {
      const payload = {
        type: form.type,
        amount: parseFloat(form.amount),
        description: form.description,
        category_id: form.category_id ? Number(form.category_id) : null
      };
      const response = await fetch(`${API_BASE}/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      setForm(f => ({ ...f, description: "", amount: "" }));
      await loadData();
      await loadInsight();
    } catch (error) {
      console.error('Error adding transaction:', error);
      alert('Failed to add transaction. Check console for details.');
    }
  };

  const remove = async (id) => {
    await fetch(`${API_BASE}/transactions/${id}`, { method: "DELETE" });
    await loadData();
    await loadInsight();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Header */}
        <header className="text-center py-8">
          <div className="inline-flex items-center gap-3 bg-white rounded-2xl px-8 py-4 shadow-lg">
            <div className="text-4xl">💰</div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Personal Finance Tracker
            </h1>
          </div>
        </header>

        {/* Stats Cards */}
        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📈</span>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">Income</div>
                <div className="text-2xl font-bold text-green-600">${totals.income.toFixed(2)}</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📉</span>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">Expenses</div>
                <div className="text-2xl font-bold text-red-600">${totals.expense.toFixed(2)}</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                totals.balance >= 0 ? 'bg-blue-100' : 'bg-orange-100'
              }`}>
                <span className="text-2xl">{totals.balance >= 0 ? '💎' : '⚠️'}</span>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">Balance</div>
                <div className={`text-2xl font-bold ${
                  totals.balance >= 0 ? 'text-blue-600' : 'text-orange-600'
                }`}>
                  ${totals.balance.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Add Transaction Form */}
        <section className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-lg">➕</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Add Transaction</h2>
          </div>
          
          <form onSubmit={submit} className="grid md:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input 
                type="date" 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={form.date}
                onChange={e => setForm(f => ({...f, date: e.target.value}))}
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
              <input 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="e.g. Coffee, Salary, Groceries"
                value={form.description}
                onChange={e => setForm(f => ({...f, description: e.target.value}))}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Amount *</label>
              <input 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                type="number" 
                step="0.01" 
                placeholder="0.00"
                value={form.amount}
                onChange={e => setForm(f => ({...f, amount: e.target.value}))}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={form.type}
                onChange={e => setForm(f => ({...f, type: e.target.value}))}
              >
                <option value="expense">💸 Expense</option>
                <option value="income">💰 Income</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={form.category_id}
                onChange={e => setForm(f => ({...f, category_id: e.target.value}))}
              >
                <option value="">Select category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-6 pt-4">
              <button 
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg"
                type="submit"
              >
                Add Transaction
              </button>
            </div>
          </form>
        </section>

        {/* Transactions List */}
        <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-lg">📊</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Recent Transactions</h2>
              <div className="ml-auto bg-gray-100 px-3 py-1 rounded-full text-sm font-medium text-gray-600">
                {transactions.length} total
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            {transactions.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📝</div>
                <p className="text-gray-500 text-lg">No transactions yet</p>
                <p className="text-gray-400">Add your first transaction above to get started!</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Description</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Type</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">Amount</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {transactions.map(t => {
                    const category = categories.find(c => c.id === t.category_id);
                    return (
                      <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(t.timestamp).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{t.description || 'No description'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {category?.name || 'Uncategorized'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            t.type === 'income' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {t.type === 'income' ? '💰 Income' : '💸 Expense'}
                          </span>
                        </td>
                        <td className={`px-6 py-4 text-right font-semibold ${
                          t.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button 
                            className="text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-1 rounded-lg transition-all text-sm font-medium"
                            onClick={() => remove(t.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* AI Insight */}
        <section className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-8 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
            <h2 className="text-2xl font-bold">AI Financial Insight</h2>
          </div>
          <div className="bg-white bg-opacity-10 rounded-xl p-6 backdrop-blur-sm">
            <p className="text-lg leading-relaxed">
              {insight || "Loading insights..."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
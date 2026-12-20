'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/adminApi';
import { Coins, RefreshCw, RotateCcw, PlusCircle, Wallet } from 'lucide-react';

interface WalletOverview {
  pointValueRupees: number;
  defaultConsultationFee: number;
  summary: {
    totalSalesPoints: number;
    totalSalesRupees: number;
    totalExpertPoints: number;
    totalExpertRupees: number;
    totalCustomerBalance: number;
  };
  salesPersons: Array<{
    id: number;
    salesCode: string;
    name: string;
    email: string;
    mobile: string | null;
    walletPoints: number;
    rupeeValue: number;
    _count: { suggestions: number; referredCustomers: number };
  }>;
  experts: Array<{
    id: number;
    expertCode: string | null;
    nameEn: string;
    nameHi: string | null;
    email: string | null;
    walletPoints: number;
    rupeeValue: number;
    consultationFee: number;
  }>;
  customers: Array<{
    id: number;
    name: string;
    email: string;
    mobile: string;
    walletBalance: number;
    referredBySales: { id: number; salesCode: string; name: string } | null;
  }>;
  transactions: Array<{
    id: number;
    ownerType: string;
    type: string;
    points: number;
    amount: string | number;
    reason: string;
    description: string | null;
    createdAt: string;
    salesPerson?: { name: string; salesCode: string } | null;
    expert?: { nameEn: string; expertCode: string | null } | null;
    customer?: { name: string; email: string } | null;
  }>;
}

export function AdminWallets({ lang }: { lang: 'en' | 'hi' }) {
  const isHi = lang === 'hi';
  const [data, setData] = useState<WalletOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState<'sales' | 'experts' | 'customers' | 'transactions'>('sales');

  const [pointRate, setPointRate] = useState('10');
  const [consultFee, setConsultFee] = useState('251');
  const [savingSettings, setSavingSettings] = useState(false);
  const [msg, setMsg] = useState('');

  // Per-row input values
  const [salesInputs, setSalesInputs] = useState<Record<number, string>>({});
  const [expertInputs, setExpertInputs] = useState<Record<number, string>>({});
  const [customerInputs, setCustomerInputs] = useState<Record<number, string>>({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<WalletOverview>('/api/admin/wallets');
      setData(res);
      setPointRate(String(res.pointValueRupees));
      setConsultFee(String(res.defaultConsultationFee));
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Failed to load wallets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setMsg('');
    try {
      await adminFetch('/api/admin/wallets/settings', {
        method: 'PUT',
        body: JSON.stringify({
          pointValueRupees: Number(pointRate),
          defaultConsultationFee: Number(consultFee)
        })
      });
      setMsg(isHi ? 'वॉलेट सेटिंग्स सहेजी गईं!' : 'Wallet settings saved!');
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setSavingSettings(false);
    }
  };

  const adjustSales = async (id: number) => {
    const pts = Number(salesInputs[id] || 0);
    if (!pts) return;
    await adminFetch(`/api/admin/wallets/sales/${id}/adjust`, {
      method: 'POST',
      body: JSON.stringify({ points: pts, description: `Admin adjusted ${pts > 0 ? '+' : ''}${pts} points` })
    });
    setSalesInputs((prev) => ({ ...prev, [id]: '' }));
    setMsg(isHi ? 'सेल्स वॉलेट अपडेट हो गया' : 'Sales wallet updated');
    await load();
  };

  const resetSales = async (id: number) => {
    await adminFetch(`/api/admin/wallets/sales/${id}/reset`, {
      method: 'POST',
      body: JSON.stringify({ description: 'Admin reset points to 0' })
    });
    setMsg(isHi ? 'सेल्स पॉइंट्स 0 कर दिए गए' : 'Sales points reset to 0');
    await load();
  };

  const addExpertPoints = async (id: number) => {
    const pts = Number(expertInputs[id] || 0);
    if (!pts) return;
    await adminFetch(`/api/admin/wallets/experts/${id}/add`, {
      method: 'POST',
      body: JSON.stringify({ points: pts, description: `Admin added ${pts} points` })
    });
    setExpertInputs((prev) => ({ ...prev, [id]: '' }));
    setMsg(isHi ? 'विशेषज्ञ वॉलेट अपडेट हो गया' : 'Expert wallet updated');
    await load();
  };

  const resetExpert = async (id: number) => {
    await adminFetch(`/api/admin/wallets/experts/${id}/reset`, {
      method: 'POST',
      body: JSON.stringify({ description: 'Admin reset points to 0' })
    });
    setMsg(isHi ? 'विशेषज्ञ पॉइंट्स 0 कर दिए गए' : 'Expert points reset to 0');
    await load();
  };

  const rechargeCustomer = async (id: number) => {
    const amount = Number(customerInputs[id] || 0);
    if (!amount || amount <= 0) return;
    await adminFetch(`/api/admin/wallets/customers/${id}/recharge`, {
      method: 'POST',
      body: JSON.stringify({ amount, description: `Admin wallet recharge ₹${amount}` })
    });
    setCustomerInputs((prev) => ({ ...prev, [id]: '' }));
    setMsg(isHi ? 'ग्राहक वॉलेट रीचार्ज हो गया' : 'Customer wallet recharged');
    await load();
  };

  const resetCustomer = async (id: number) => {
    await adminFetch(`/api/admin/wallets/customers/${id}/reset`, {
      method: 'POST',
      body: JSON.stringify({ description: 'Admin reset balance to ₹0' })
    });
    setMsg(isHi ? 'ग्राहक वॉलेट 0 कर दिया गया' : 'Customer wallet reset to ₹0');
    await load();
  };

  if (loading && !data) {
    return <div className="p-6 text-navy">{isHi ? 'वॉलेट डेटा लोड हो रहा है...' : 'Loading wallet data...'}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-2xl font-bold text-navy inline-flex items-center gap-2">
          <Wallet className="w-6 h-6 text-[#991B1B]" />
          <span>{isHi ? 'वॉलेट एवं पॉइंट्स प्रबंधन' : 'Wallet & Points Management'}</span>
        </h2>
        <button
          type="button"
          onClick={load}
          className="px-3.5 py-2 rounded-xl border border-gold/40 bg-pearl text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-sand"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{isHi ? 'रीफ्रेश' : 'Refresh'}</span>
        </button>
      </div>

      {msg && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald/15 text-emerald text-xs font-bold">
          {msg}
        </div>
      )}

      {/* Point Value & Fee Configuration */}
      <form onSubmit={saveSettings} className="bg-pearl border border-gold/40 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-navy/80 mb-1">
            {isHi ? '1 पॉइंट का मूल्य (₹ में)' : '1 Point Value in Rupees (₹)'}
          </label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={pointRate}
            onChange={(e) => setPointRate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm font-bold"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy/80 mb-1">
            {isHi ? 'डिफ़ॉल्ट ज्योतिष परामर्श शुल्क (₹)' : 'Default Jyotish Advice Fee (₹)'}
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={consultFee}
            onChange={(e) => setConsultFee(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm font-bold"
          />
        </div>
        <button type="submit" disabled={savingSettings} className="gold-btn px-5 py-2.5 rounded-xl text-sm font-bold">
          {savingSettings ? (isHi ? 'सहेजा जा रहा...' : 'Saving...') : isHi ? 'दरें सहेजें' : 'Save Wallet Rates'}
        </button>
      </form>

      {/* Summary Cards */}
      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-pearl border border-gold/40 rounded-2xl p-5">
            <p className="text-xs font-semibold text-navy/70">{isHi ? 'सेल्स टीम कुल पॉइंट्स' : 'Sales Team Total'}</p>
            <p className="font-heading text-2xl font-bold text-navy mt-1">
              {data.summary.totalSalesPoints} pts <span className="text-[#991B1B]">(₹{data.summary.totalSalesRupees})</span>
            </p>
          </div>
          <div className="bg-pearl border border-gold/40 rounded-2xl p-5">
            <p className="text-xs font-semibold text-navy/70">{isHi ? 'विशेषज्ञ कुल पॉइंट्स' : 'Experts Total'}</p>
            <p className="font-heading text-2xl font-bold text-navy mt-1">
              {data.summary.totalExpertPoints} pts <span className="text-[#991B1B]">(₹{data.summary.totalExpertRupees})</span>
            </p>
          </div>
          <div className="bg-pearl border border-gold/40 rounded-2xl p-5">
            <p className="text-xs font-semibold text-navy/70">{isHi ? 'ग्राहक कुल वॉलेट बैलेंस' : 'Customers Total Balance'}</p>
            <p className="font-heading text-2xl font-bold text-emerald mt-1">₹{data.summary.totalCustomerBalance}</p>
          </div>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { k: 'sales', en: `Sales Wallets (${data?.salesPersons.length ?? 0})`, hi: `सेल्स वॉलेट (${data?.salesPersons.length ?? 0})` },
          { k: 'experts', en: `Expert Wallets (${data?.experts.length ?? 0})`, hi: `विशेषज्ञ वॉलेट (${data?.experts.length ?? 0})` },
          { k: 'customers', en: `Customer Wallets (${data?.customers.length ?? 0})`, hi: `ग्राहक वॉलेट (${data?.customers.length ?? 0})` },
          { k: 'transactions', en: `All Transactions (${data?.transactions.length ?? 0})`, hi: `सभी लेन-देन (${data?.transactions.length ?? 0})` }
        ].map((item) => (
          <button
            key={item.k}
            type="button"
            onClick={() => setSubTab(item.k as typeof subTab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              subTab === item.k ? 'bg-navy text-pearl' : 'bg-pearl border border-gold/40 text-navy hover:bg-sand'
            }`}
          >
            {isHi ? item.hi : item.en}
          </button>
        ))}
      </div>

      {/* Sales Wallets */}
      {subTab === 'sales' && data && (
        <div className="bg-pearl border border-gold/40 rounded-2xl p-4 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="border-b border-gold/30 text-navy/70">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">{isHi ? 'नाम' : 'Name'}</th>
                <th className="py-2 pr-3">{isHi ? 'रेफरल / सुझाव' : 'Ref / Sugg'}</th>
                <th className="py-2 pr-3">{isHi ? 'पॉइंट्स' : 'Points'}</th>
                <th className="py-2 pr-3">{isHi ? 'मूल्य (₹)' : 'Value (₹)'}</th>
                <th className="py-2">{isHi ? 'नियंत्रण' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {data.salesPersons.map((sp) => (
                <tr key={sp.id}>
                  <td className="py-3 pr-3 font-mono font-bold text-[#991B1B]">{sp.salesCode}</td>
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-navy">{sp.name}</div>
                    <div className="text-[11px] text-navy/60">{sp.email}</div>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    {sp._count.referredCustomers} ref • {sp._count.suggestions} sugg
                  </td>
                  <td className="py-3 pr-3 font-bold text-navy">{sp.walletPoints} pts</td>
                  <td className="py-3 pr-3 font-bold text-emerald">₹{sp.rupeeValue}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        placeholder="+/- pts"
                        value={salesInputs[sp.id] || ''}
                        onChange={(e) => setSalesInputs((p) => ({ ...p, [sp.id]: e.target.value }))}
                        className="w-20 px-2 py-1.5 rounded-lg border border-gold/40 bg-ivory text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => adjustSales(sp.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-navy text-pearl text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        {isHi ? 'जोड़ें' : 'Apply'}
                      </button>
                      <button
                        type="button"
                        onClick={() => resetSales(sp.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {isHi ? '0 करें' : 'Reset 0'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Expert Wallets */}
      {subTab === 'experts' && data && (
        <div className="bg-pearl border border-gold/40 rounded-2xl p-4 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="border-b border-gold/30 text-navy/70">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">{isHi ? 'विशेषज्ञ' : 'Expert'}</th>
                <th className="py-2 pr-3">{isHi ? 'पॉइंट्स' : 'Points'}</th>
                <th className="py-2 pr-3">{isHi ? 'मूल्य (₹)' : 'Value (₹)'}</th>
                <th className="py-2">{isHi ? 'नियंत्रण' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {data.experts.map((ex) => (
                <tr key={ex.id}>
                  <td className="py-3 pr-3 font-mono font-bold text-[#991B1B]">{ex.expertCode || `EXP-${ex.id}`}</td>
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-navy">{isHi ? ex.nameHi || ex.nameEn : ex.nameEn}</div>
                    <div className="text-[11px] text-navy/60">{ex.email || '-'}</div>
                  </td>
                  <td className="py-3 pr-3 font-bold text-navy">{ex.walletPoints} pts</td>
                  <td className="py-3 pr-3 font-bold text-emerald">₹{ex.rupeeValue}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        placeholder="pts"
                        value={expertInputs[ex.id] || ''}
                        onChange={(e) => setExpertInputs((p) => ({ ...p, [ex.id]: e.target.value }))}
                        className="w-20 px-2 py-1.5 rounded-lg border border-gold/40 bg-ivory text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => addExpertPoints(ex.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-navy text-pearl text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        {isHi ? 'पॉइंट्स जोड़ें' : 'Add Points'}
                      </button>
                      <button
                        type="button"
                        onClick={() => resetExpert(ex.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {isHi ? '0 करें' : 'Reset 0'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Customer Wallets */}
      {subTab === 'customers' && data && (
        <div className="bg-pearl border border-gold/40 rounded-2xl p-4 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="border-b border-gold/30 text-navy/70">
              <tr>
                <th className="py-2 pr-3">{isHi ? 'ग्राहक' : 'Customer'}</th>
                <th className="py-2 pr-3">{isHi ? 'मोबाइल' : 'Mobile'}</th>
                <th className="py-2 pr-3">{isHi ? 'रेफरर' : 'Referred By'}</th>
                <th className="py-2 pr-3">{isHi ? 'बैलेंस (₹)' : 'Balance (₹)'}</th>
                <th className="py-2">{isHi ? 'रीचार्ज / नियंत्रण' : 'Recharge / Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {data.customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-navy">{c.name}</div>
                    <div className="text-[11px] text-navy/60">{c.email}</div>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs">{c.mobile}</td>
                  <td className="py-3 pr-3 text-xs">
                    {c.referredBySales ? `${c.referredBySales.salesCode} (${c.referredBySales.name})` : '-'}
                  </td>
                  <td className="py-3 pr-3 font-bold text-emerald">₹{c.walletBalance.toFixed(2)}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        placeholder="₹ amount"
                        value={customerInputs[c.id] || ''}
                        onChange={(e) => setCustomerInputs((p) => ({ ...p, [c.id]: e.target.value }))}
                        className="w-24 px-2 py-1.5 rounded-lg border border-gold/40 bg-ivory text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => rechargeCustomer(c.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        {isHi ? 'राशि जोड़ें' : 'Add ₹'}
                      </button>
                      <button
                        type="button"
                        onClick={() => resetCustomer(c.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {isHi ? '0 करें' : 'Reset 0'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* All Transactions */}
      {subTab === 'transactions' && data && (
        <div className="bg-pearl border border-gold/40 rounded-2xl p-4 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="border-b border-gold/30 text-navy/70">
              <tr>
                <th className="py-2 pr-3">{isHi ? 'दिनांक' : 'Date'}</th>
                <th className="py-2 pr-3">{isHi ? 'खाता' : 'Owner'}</th>
                <th className="py-2 pr-3">{isHi ? 'प्रकार' : 'Type'}</th>
                <th className="py-2 pr-3">{isHi ? 'पॉइंट्स' : 'Points'}</th>
                <th className="py-2 pr-3">{isHi ? 'राशि (₹)' : 'Amount (₹)'}</th>
                <th className="py-2">{isHi ? 'विवरण' : 'Description'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {data.transactions.map((t) => {
                const ownerLabel =
                  t.ownerType === 'SALES'
                    ? `${t.salesPerson?.salesCode || ''} ${t.salesPerson?.name || 'Sales'}`
                    : t.ownerType === 'EXPERT'
                      ? `${t.expert?.expertCode || ''} ${t.expert?.nameEn || 'Expert'}`
                      : `${t.customer?.name || 'Customer'}`;
                return (
                  <tr key={t.id}>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-navy/70">{new Date(t.createdAt).toLocaleString()}</td>
                    <td className="py-2.5 pr-3">
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-sand text-navy mr-1.5">
                        {t.ownerType}
                      </span>
                      <span className="font-semibold text-navy">{ownerLabel}</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${t.type === 'CREDIT' ? 'bg-emerald/15 text-emerald' : 'bg-rose-100 text-rose-800'}`}>
                        {t.type}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-bold">{t.points !== 0 ? (t.points > 0 ? `+${t.points}` : t.points) : '-'}</td>
                    <td className="py-2.5 pr-3 font-bold">₹{Number(t.amount).toFixed(2)}</td>
                    <td className="py-2.5 text-navy/80">{t.description || t.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

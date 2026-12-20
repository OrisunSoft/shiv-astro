'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Eye, FileText, MessageCircle, Plus, Trash2, UserCheck, X, XCircle } from 'lucide-react';
import { adminFetch, adminUploadFile } from '@/lib/adminApi';
import { API_URL, assetUrl } from '@/lib/api';

interface SalesRow {
  id: number;
  salesCode: string;
  name: string;
  email: string;
  mobile: string | null;
  gender: string | null;
  aadhaarNo: string | null;
  panCardNo?: string | null;
  address: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  pincode: string | null;
  resumeSummary: string | null;
  resumeUrl: string | null;
  educationDocUrl?: string | null;
  photoUrl: string | null;
  certificateUrl: string | null;
  active: boolean;
  createdAt: string;
  _count?: { suggestions: number };
}

interface SuggestionRow {
  id: number;
  nameEn: string;
  nameHi: string | null;
  placeCity: string;
  district: string | null;
  state: string | null;
  pincode: string | null;
  contact: string;
  email: string | null;
  specialization: string | null;
  experienceYears: number;
  languages: string | null;
  notes: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  adminNotes: string | null;
  createdUsername: string | null;
  createdPassword: string | null;
  createdAt: string;
  salesPerson?: {
    id: number;
    name: string;
    salesCode: string;
    email: string;
    mobile: string | null;
  };
}

export function AdminSalesTeam({ lang }: { lang: 'en' | 'hi' }) {
  const isHi = lang === 'hi';
  const [rows, setRows] = useState<SalesRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewingRow, setViewingRow] = useState<SalesRow | null>(null);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    mobile: '',
    gender: 'male',
    aadhaarNo: '',
    panCardNo: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
    address: '',
    educationDocUrl: '',
    certificateUrl: '',
    active: true
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ sales: SalesRow[] }>('/api/admin/sales');
      setRows(res.sales || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setErr('');
    setForm({
      name: '',
      email: '',
      password: '',
      mobile: '',
      gender: 'male',
      aadhaarNo: '',
      panCardNo: '',
      city: '',
      district: '',
      state: '',
      pincode: '',
      address: '',
      educationDocUrl: '',
      certificateUrl: '',
      active: true
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      if (editingId) {
        await adminFetch(`/api/admin/sales/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form)
        });
      } else {
        await adminFetch('/api/admin/sales', {
          method: 'POST',
          body: JSON.stringify(form)
        });
      }
      setShowForm(false);
      resetForm();
      await load();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save sales person');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy">
            {isHi ? 'सेल्स टीम प्रबंधन (Sales Persons)' : 'Sales Team Management'}
          </h2>
          <p className="text-xs text-navy/70">
            {isHi
              ? 'सेल्स पर्सन लॉगिन बनाएं, उनकी प्रोफ़ाइल, आधार व रिज्यूमे विवरण देखें।'
              : 'Create Sales Person logins and review their profile, Aadhaar, and suggestion counts.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm((s) => !s);
          }}
          className="gold-btn px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {isHi ? 'नया सेल्स पर्सन जोड़ें' : 'Add Sales Person'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-pearl border border-gold/40 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'नाम *' : 'Name *'}</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'ईमेल (लॉगिन) *' : 'Email (Login) *'}</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {editingId ? (isHi ? 'नया पासवर्ड (वैकल्पिक)' : 'New Password (Optional)') : isHi ? 'पासवर्ड *' : 'Password *'}
            </label>
            <input
              type="text"
              required={!editingId}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Sales@123"
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'मोबाइल' : 'Mobile'}</label>
            <input
              type="text"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'आधार नंबर' : 'Aadhaar No.'}</label>
            <input
              type="text"
              value={form.aadhaarNo}
              onChange={(e) => setForm({ ...form, aadhaarNo: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'लिंग' : 'Gender'}</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            >
              <option value="male">{isHi ? 'पुरुष' : 'Male'}</option>
              <option value="female">{isHi ? 'महिला' : 'Female'}</option>
              <option value="other">{isHi ? 'अन्य' : 'Other'}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'पैन कार्ड नंबर (PAN)' : 'PAN Card Number'}</label>
            <input
              type="text"
              value={form.panCardNo}
              onChange={(e) => setForm({ ...form, panCardNo: e.target.value.toUpperCase() })}
              placeholder="ABCDE1234F"
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm uppercase font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'शहर / जिला' : 'City / District'}</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{isHi ? 'राज्य / पिनकोड' : 'State / Pincode'}</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
              <input
                type="text"
                placeholder="Pincode"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-5">
            <input
              type="checkbox"
              id="sales-active"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            <label htmlFor="sales-active" className="text-xs font-semibold">{isHi ? 'सक्रिय (Active)' : 'Active'}</label>
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-3">
            <label className="cursor-pointer px-3.5 py-2 rounded-xl border border-dashed border-gold bg-ivory text-xs font-semibold inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-royal" />
              <span>
                {form.certificateUrl
                  ? isHi
                    ? 'प्रमाणपत्र अपलोड हो गया ✓'
                    : 'Certificate Uploaded ✓'
                  : isHi
                  ? 'प्रमाणपत्र अपलोड करें (Image/PDF)'
                  : 'Upload Certificate (Image/PDF)'}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const kind = f.type === 'application/pdf' ? 'pdf-preview' : 'image';
                    const url = await adminUploadFile(f, kind);
                    setForm((prev) => ({ ...prev, certificateUrl: url }));
                  }
                }}
              />
            </label>
            <label className="cursor-pointer px-3.5 py-2 rounded-xl border border-dashed border-gold bg-ivory text-xs font-semibold inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#991B1B]" />
              <span>
                {form.educationDocUrl
                  ? isHi
                    ? 'शिक्षा PDF अपलोड हो गया ✓'
                    : 'Education PDF Uploaded ✓'
                  : isHi
                  ? 'शैक्षणिक दस्तावेज़ PDF अपलोड करें'
                  : 'Upload Education Document (PDF)'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await adminUploadFile(f, 'pdf-private');
                    setForm((prev) => ({ ...prev, educationDocUrl: url }));
                  }
                }}
              />
            </label>
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-3">
            <button type="submit" className="gold-btn px-5 py-2 rounded-full text-xs font-bold">
              {editingId ? (isHi ? 'अपडेट करें' : 'Update') : isHi ? 'सेल्स अकाउंट बनाएं' : 'Create Sales Account'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-full border border-gold/40 text-xs">
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
            {err && <span className="text-xs text-ruby font-semibold">{err}</span>}
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-navy/70">{isHi ? 'लोड हो रहा है...' : 'Loading...'}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map((r) => (
            <div key={r.id} className="bg-pearl border border-gold/35 rounded-2xl p-4 sm:p-5 space-y-2.5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {r.photoUrl ? (
                    <img
                      src={assetUrl(r.photoUrl)}
                      alt={r.name}
                      className="w-12 h-12 rounded-xl object-cover border border-gold/40 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-ivory border border-gold/40 flex items-center justify-center font-bold text-navy shrink-0">
                      {r.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono font-bold text-royal">{r.salesCode}</span>
                    <h3 className="font-heading text-lg font-bold text-navy truncate">{r.name}</h3>
                    <p className="text-xs text-navy/75 break-all">{r.email} • {r.mobile || '-'}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${r.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                  {r.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <div className="text-xs text-navy/80 space-y-1 pt-2 border-t border-gold/20">
                <p><strong>{isHi ? 'आधार:' : 'Aadhaar:'}</strong> {r.aadhaarNo || '-'} | <strong>{isHi ? 'पैन:' : 'PAN:'}</strong> {r.panCardNo || '-'}</p>
                <p><strong>{isHi ? 'पता:' : 'Address:'}</strong> {[r.address, r.city, r.district, r.state, r.pincode].filter(Boolean).join(', ') || '-'}</p>
                {r.resumeSummary && <p className="line-clamp-2"><strong>{isHi ? 'रिज्यूमे:' : 'Resume:'}</strong> {r.resumeSummary}</p>}
                <p className="text-royal font-semibold">
                  {isHi ? `कुल विशेषज्ञ सुझाव: ${r._count?.suggestions ?? 0}` : `Expert Recommendations: ${r._count?.suggestions ?? 0}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setViewingRow(r)}
                  className="px-3 py-1.5 rounded-lg bg-sky-soft text-royal text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {isHi ? 'पूरा विवरण / रिज्यूमे' : 'View Full Details'}
                </button>
                {r.resumeUrl && (
                  <a
                    href={`${API_URL}/api/admin/sales/${r.id}/resume`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {isHi ? 'रिज्यूमे PDF' : 'Resume PDF'}
                  </a>
                )}
                {r.educationDocUrl && (
                  <a
                    href={`${API_URL}/api/admin/sales/${r.id}/education`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {isHi ? 'शिक्षा PDF' : 'Education PDF'}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(r.id);
                    setForm({
                      name: r.name,
                      email: r.email,
                      password: '',
                      mobile: r.mobile || '',
                      gender: r.gender || 'male',
                      aadhaarNo: r.aadhaarNo || '',
                      panCardNo: r.panCardNo || '',
                      city: r.city || '',
                      district: r.district || '',
                      state: r.state || '',
                      pincode: r.pincode || '',
                      address: r.address || '',
                      educationDocUrl: r.educationDocUrl || '',
                      certificateUrl: r.certificateUrl || '',
                      active: r.active
                    });
                    setShowForm(true);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-gold/40 text-xs font-semibold text-navy hover:bg-ivory"
                >
                  {isHi ? 'संपादित करें' : 'Edit'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(isHi ? 'क्या इस सेल्स अकाउंट को हटाएं?' : 'Delete this sales account?')) return;
                    await adminFetch(`/api/admin/sales/${r.id}`, { method: 'DELETE' });
                    await load();
                  }}
                  className="p-1.5 rounded-lg border border-ruby/30 text-ruby hover:bg-ruby/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Sales Person Details & Resume Modal */}
      {viewingRow && (
        <div className="fixed inset-0 z-50 bg-navy/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-pearl border border-gold/50 rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-gold/25 pb-3">
              <div className="flex items-center gap-3">
                {viewingRow.photoUrl && (
                  <img src={assetUrl(viewingRow.photoUrl)} alt={viewingRow.name} className="w-14 h-14 rounded-xl object-cover border border-gold/40" />
                )}
                <div>
                  <span className="text-xs font-mono font-bold text-royal">{viewingRow.salesCode}</span>
                  <h3 className="font-heading text-xl font-bold text-navy">{viewingRow.name}</h3>
                </div>
              </div>
              <button type="button" onClick={() => setViewingRow(null)} className="p-1.5 rounded-lg hover:bg-ivory">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-navy/85">
              <p><strong>{isHi ? 'ईमेल:' : 'Email:'}</strong> <span className="break-all">{viewingRow.email}</span></p>
              <p><strong>{isHi ? 'मोबाइल:' : 'Mobile:'}</strong> {viewingRow.mobile || '-'}</p>
              <p><strong>{isHi ? 'लिंग:' : 'Gender:'}</strong> {viewingRow.gender || '-'}</p>
              <p><strong>{isHi ? 'आधार नंबर:' : 'Aadhaar No:'}</strong> {viewingRow.aadhaarNo || '-'}</p>
              <p><strong>{isHi ? 'पैन कार्ड:' : 'PAN Card:'}</strong> {viewingRow.panCardNo || '-'}</p>
              <p><strong>{isHi ? 'शहर / जिला:' : 'City / District:'}</strong> {[viewingRow.city, viewingRow.district].filter(Boolean).join(', ') || '-'}</p>
              <p><strong>{isHi ? 'राज्य / पिनकोड:' : 'State / Pincode:'}</strong> {[viewingRow.state, viewingRow.pincode].filter(Boolean).join(' - ') || '-'}</p>
              <p className="sm:col-span-2"><strong>{isHi ? 'पूरा पता:' : 'Full Address:'}</strong> {viewingRow.address || '-'}</p>
            </div>
            <div className="bg-ivory border border-gold/25 rounded-xl p-3.5 text-xs space-y-2">
              <p className="font-bold text-navy">{isHi ? 'रिज्यूमे / कार्य अनुभव:' : 'Resume / Experience Summary:'}</p>
              <p className="text-navy/80 whitespace-pre-line">{viewingRow.resumeSummary || (isHi ? 'कोई विवरण नहीं भरा गया।' : 'No resume summary provided yet.')}</p>
              {viewingRow.resumeUrl && (
                <a
                  href={`${API_URL}/api/admin/sales/${viewingRow.id}/resume`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold mt-2 mr-2"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {isHi ? 'अपलोड किया गया रिज्यूमे PDF देखें' : 'Open Uploaded Resume PDF'}
                </a>
              )}
              {viewingRow.educationDocUrl && (
                <a
                  href={`${API_URL}/api/admin/sales/${viewingRow.id}/education`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full bg-navy text-pearl inline-flex items-center gap-1.5 text-xs font-bold mt-2"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {isHi ? 'शैक्षणिक दस्तावेज़ PDF देखें' : 'Open Education PDF'}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminExpertSuggestions({ lang }: { lang: 'en' | 'hi' }) {
  const isHi = lang === 'hi';
  const [items, setItems] = useState<SuggestionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [err, setErr] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ suggestions: SuggestionRow[] }>('/api/admin/suggestions');
      setItems(res.suggestions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openAcceptModal = (s: SuggestionRow) => {
    setErr('');
    setAcceptingId(s.id);
    const slugUser = s.email || `${s.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '')}@shivastro.in`;
    setUsername(slugUser);
    setPassword(`Expert@${Math.floor(1000 + Math.random() * 9000)}`);
    setAdminNotes('');
  };

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptingId) return;
    setErr('');
    try {
      await adminFetch(`/api/admin/suggestions/${acceptingId}/accept`, {
        method: 'POST',
        body: JSON.stringify({ username, password, adminNotes })
      });
      setAcceptingId(null);
      await load();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to accept');
    }
  };

  const handleReject = async (id: number) => {
    const reason = window.prompt(isHi ? 'अस्वीकार करने का कारण (वैकल्पिक):' : 'Rejection reason (optional):') || '';
    await adminFetch(`/api/admin/suggestions/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ adminNotes: reason })
    });
    await load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-2xl font-bold text-navy">
          {isHi ? 'सेल्स टीम द्वारा सुझाए गए विशेषज्ञ (Expert Recommendations)' : 'Expert Recommendations from Sales'}
        </h2>
        <p className="text-xs text-navy/70">
          {isHi
            ? 'सुझाव स्वीकार (Accept) कर विशेषज्ञ का लॉगिन यूज़रनेम व पासवर्ड बनाएं — यह स्वतः विशेषज्ञ सूची और सेल्स पोर्टल में दिखने लगेगा।'
            : 'Accept suggestions to create Expert login credentials. Accepted experts are added to the Experts list and credentials are sent to the Sales Person.'}
        </p>
      </div>

      {acceptingId && (
        <form onSubmit={handleAccept} className="bg-emerald-50/70 border-2 border-emerald-400 rounded-2xl p-5 space-y-3">
          <h3 className="font-heading text-lg font-bold text-emerald-950 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald" />
            {isHi ? 'विशेषज्ञ स्वीकार करें एवं लॉगिन आईडी-पासवर्ड बनाएं' : 'Accept & Create Expert Login Credentials'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">{isHi ? 'लॉगिन यूज़रनेम / ईमेल *' : 'Expert Username / Email *'}</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{isHi ? 'पासवर्ड (कम से कम 6 अक्षर) *' : 'Password (min 6 chars) *'}</label>
              <input
                type="text"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{isHi ? 'एडमिन टिप्पणी' : 'Admin Note'}</label>
              <input
                type="text"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 bg-white text-sm"
              />
            </div>
          </div>
          {err && <p className="text-xs font-semibold text-ruby">{err}</p>}
          <div className="flex items-center gap-2">
            <button type="submit" className="gold-btn px-5 py-2 rounded-full text-xs font-bold">
              {isHi ? 'स्वीकार करें व विशेषज्ञ बनाएं' : 'Accept & Create Expert'}
            </button>
            <button type="button" onClick={() => setAcceptingId(null)} className="px-4 py-2 rounded-full border border-slate-300 text-xs bg-white">
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-navy/70">{isHi ? 'लोड हो रहा है...' : 'Loading...'}</p>
      ) : items.length === 0 ? (
        <div className="bg-pearl border border-gold/30 rounded-2xl p-8 text-center text-sm text-navy/70">
          {isHi ? 'अभी कोई विशेषज्ञ सुझाव प्राप्त नहीं हुआ है।' : 'No expert suggestions yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((s) => {
            const credsMsg =
              s.createdUsername && s.createdPassword
                ? `Expert Login Ready for ${s.nameEn}:\nUsername: ${s.createdUsername}\nPassword: ${s.createdPassword}`
                : '';
            const salesWa = (s.salesPerson?.mobile || '').replace(/\D/g, '');
            const salesWaNum = salesWa.length === 10 ? `91${salesWa}` : salesWa;

            return (
              <div key={s.id} className="bg-pearl border border-gold/35 rounded-2xl p-5 space-y-2.5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-navy">
                      {s.nameEn} {s.nameHi ? `(${s.nameHi})` : ''}
                    </h3>
                    <p className="text-xs text-royal font-medium">
                      {s.specialization || 'Vedic Astrology'} • {s.experienceYears} yrs
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      s.status === 'ACCEPTED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : s.status === 'REJECTED'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>

                <div className="text-xs text-navy/80 space-y-1">
                  <p>
                    <strong>{isHi ? 'स्थान:' : 'Location:'}</strong> {[s.placeCity, s.district, s.state, s.pincode].filter(Boolean).join(', ')}
                  </p>
                  <p>
                    <strong>{isHi ? 'संपर्क:' : 'Contact:'}</strong> {s.contact} {s.email ? `• ${s.email}` : ''}
                  </p>
                  {s.salesPerson && (
                    <p className="text-royal">
                      <strong>{isHi ? 'सुझावकर्ता सेल्स पर्सन:' : 'Recommended By:'}</strong> {s.salesPerson.name} ({s.salesPerson.salesCode})
                    </p>
                  )}
                  {s.notes && <p className="bg-ivory p-2 rounded-lg border border-gold/20">{s.notes}</p>}
                </div>

                {s.status === 'PENDING' && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => openAcceptModal(s)}
                      className="px-3.5 py-1.5 rounded-full bg-emerald text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isHi ? 'स्वीकार करें व लॉगिन बनाएं' : 'Accept & Create Login'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(s.id)}
                      className="px-3.5 py-1.5 rounded-full border border-ruby/40 text-ruby text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {isHi ? 'अस्वीकार करें' : 'Reject'}
                    </button>
                  </div>
                )}

                {s.status === 'ACCEPTED' && s.createdUsername && s.createdPassword && (
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs space-y-1.5">
                    <p className="font-mono text-navy">
                      <strong>Username:</strong> {s.createdUsername} | <strong>Pass:</strong> {s.createdPassword}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(credsMsg);
                          setCopiedId(s.id);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-900 font-semibold inline-flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        {copiedId === s.id ? 'Copied!' : 'Copy'}
                      </button>
                      {salesWaNum && (
                        <a
                          href={`https://wa.me/${salesWaNum}?text=${encodeURIComponent(credsMsg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-emerald text-white font-semibold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3 h-3" />
                          {isHi ? 'सेल्स को WhatsApp भेजें' : 'Send to Sales on WhatsApp'}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

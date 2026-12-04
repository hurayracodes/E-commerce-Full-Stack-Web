import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Loader2, Plus, TicketPercent, Trash2 } from "lucide-react";
import { BASE_URL, errMsg, formatDate } from "../utils/Helpers";

const EMPTY_FORM = {
  code: "",
  type: "percent",
  value: "",
  maxDiscount: "",
  minOrder: "",
  maxUses: "",
  perUserLimit: "1",
  expiresAt: "",
};

function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const loadCoupons = useCallback(async () => {
    try {
      const { data } = await axios.get(`${BASE_URL}/api/coupons`);
      setCoupons(data);
      setError("");
    } catch (err) {
      setError(errMsg(err, "Coupons load nahi ho sake."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    axios
      .get(`${BASE_URL}/api/coupons`)
      .then(({ data }) => {
        if (active) setCoupons(data);
      })
      .catch((err) => {
        if (active) setError(errMsg(err, "Coupons load nahi ho sake."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const createCoupon = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await axios.post(`${BASE_URL}/api/coupons`, form);
      setForm(EMPTY_FORM);
      await loadCoupons();
    } catch (err) {
      setError(errMsg(err, "Coupon create nahi ho saka."));
    } finally {
      setSaving(false);
    }
  };

  const toggleCoupon = async (coupon) => {
    setBusyId(coupon._id);
    setError("");
    try {
      await axios.patch(`${BASE_URL}/api/coupons/${coupon._id}`, { active: !coupon.active });
      await loadCoupons();
    } catch (err) {
      setError(errMsg(err, "Coupon update nahi ho saka."));
    } finally {
      setBusyId("");
    }
  };

  const deleteCoupon = async (coupon) => {
    if (!window.confirm(`${coupon.code} coupon delete karna hai?`)) return;
    setBusyId(coupon._id);
    setError("");
    try {
      await axios.delete(`${BASE_URL}/api/coupons/${coupon._id}`);
      setCoupons((current) => current.filter((item) => item._id !== coupon._id));
    } catch (err) {
      setError(errMsg(err, "Coupon delete nahi ho saka."));
    } finally {
      setBusyId("");
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900";

  return (
    <main className="min-h-screen bg-white px-4 py-8 text-neutral-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <div className="flex items-center gap-3">
            <TicketPercent className="h-7 w-7" />
            <h1 className="text-3xl font-black">Coupons</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">Create and manage checkout discount codes.</p>
        </header>

        <form onSubmit={createCoupon} className="rounded-3xl border border-neutral-200 p-5">
          <h2 className="mb-4 text-lg font-black">Create coupon</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 text-xs font-bold">
              Code
              <input name="code" value={form.code} onChange={onChange} required maxLength={20} className={fieldClass} placeholder="SAVE20" />
            </label>
            <label className="space-y-1 text-xs font-bold">
              Discount type
              <select name="type" value={form.type} onChange={onChange} className={fieldClass}>
                <option value="percent">Percent</option>
                <option value="fixed">Fixed amount (Rs.)</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-bold">
              Value
              <input name="value" type="number" min="1" max={form.type === "percent" ? 90 : undefined} value={form.value} onChange={onChange} required className={fieldClass} />
            </label>
            <label className="space-y-1 text-xs font-bold">
              Minimum order (Rs.)
              <input name="minOrder" type="number" min="0" value={form.minOrder} onChange={onChange} className={fieldClass} />
            </label>
            {form.type === "percent" && (
              <label className="space-y-1 text-xs font-bold">
                Maximum discount (Rs.; 0 = none)
                <input name="maxDiscount" type="number" min="0" value={form.maxDiscount} onChange={onChange} className={fieldClass} />
              </label>
            )}
            <label className="space-y-1 text-xs font-bold">
              Total uses (0 = unlimited)
              <input name="maxUses" type="number" min="0" value={form.maxUses} onChange={onChange} className={fieldClass} />
            </label>
            <label className="space-y-1 text-xs font-bold">
              Uses per customer (0 = unlimited)
              <input name="perUserLimit" type="number" min="0" value={form.perUserLimit} onChange={onChange} className={fieldClass} />
            </label>
            <label className="space-y-1 text-xs font-bold">
              Expiry date (optional)
              <input name="expiresAt" type="date" value={form.expiresAt} onChange={onChange} className={fieldClass} />
            </label>
          </div>
          {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#10140a] px-5 py-2.5 text-sm font-extrabold text-[#C5F24E] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Create coupon
          </button>
        </form>

        <section className="mt-8">
          <h2 className="mb-3 text-lg font-black">Existing coupons</h2>
          {loading && <p className="py-8 text-center text-sm text-neutral-500">Loading coupons…</p>}
          {!loading && !coupons.length && <p className="py-8 text-center text-sm text-neutral-500">No coupons yet.</p>}
          <div className="space-y-3">
            {coupons.map((coupon) => (
              <article key={coupon._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 p-4">
                <div>
                  <p className="font-black">{coupon.code} <span className="ml-2 text-sm font-bold text-neutral-500">{coupon.type === "percent" ? `${coupon.value}% off` : `Rs. ${coupon.value} off`}</span></p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Uses: {coupon.usedCount}/{coupon.maxUses || "∞"} · Min order Rs. {coupon.minOrder}
                    {coupon.expiresAt && ` · Expires ${formatDate(coupon.expiresAt)}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === coupon._id}
                    onClick={() => toggleCoupon(coupon)}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold ${coupon.active ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-600"}`}
                  >
                    {busyId === coupon._id ? "Saving…" : coupon.active ? "Active" : "Inactive"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === coupon._id}
                    onClick={() => deleteCoupon(coupon)}
                    aria-label={`Delete ${coupon.code}`}
                    className="rounded-full p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default Coupons;
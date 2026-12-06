// components/HomeUi/TrustStrip.jsx (NAYI file) — sirf wo baatein jo aap ki site mein sach mein hain.
import { Banknote, Truck, PackageSearch } from "lucide-react";
import { FREE_SHIPPING_OVER } from "../../utils/Helpers";

const LIME = "#C5F24E";
const INK = "#10140a";

export default function TrustStrip() {
  const items = [
    { icon: Banknote, title: "Cash on delivery", text: "Saman milne par payment karein" },
    { icon: Truck, title: "Free shipping", text: `Rs. ${FREE_SHIPPING_OVER} se upar ke orders par` },
    { icon: PackageSearch, title: "Order tracking", text: "My Orders mein apna order status dekhein" },
  ];
  return (
    <section className="bg-white px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto grid max-w-7xl gap-3 rounded-[32px] border border-neutral-200 bg-neutral-50 p-5 sm:grid-cols-3 sm:p-6">
        {items.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full" style={{ background: LIME, color: INK }}>
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-neutral-900">{title}</p>
              <p className="text-xs text-neutral-500">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
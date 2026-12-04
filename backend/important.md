# Sale + Coupon — kahan kya lagana hai

## ORDER (zaroori): pehle BACKEND deploy, phir FRONTEND
Warna frontend sale price dikhayega aur server purani price charge karega.

## Folder structure
backend/
  models/ProductModel.js     (aap ke paas: sizes field add karein agar nahi)
  models/OrderModel.js       (items mein originalPrice:Number; order mein couponCode:{type:String,default:""}, couponDiscount:{type:Number,default:0})
  models/CouponModel.js      (pehle de chuka)
  routes/ProductRoute.js     (REPLACE - is folder mein)
  routes/OrderRoutes.js      (REPLACE)
  routes/CouponRoutes.js     (NEW)
  utils/pricing.js           (NEW)
  server.js                  import couponRoutes from "./routes/CouponRoutes.js"; app.use("/api/coupons", couponRoutes);

frontend/src/
  utils/pricing.js                  NEW
  hooks/useCountdown.js             NEW
  components/HomeUi/PriceTag.jsx    NEW
  components/HomeUi/SaleBanner.jsx  NEW
  components/HomeUi/DealsSection.jsx NEW
  admin/Coupons.jsx                 NEW
  pages/Cart.jsx                    REPLACE (aap ke exact code par bana hai)

## Chhote patches (find -> replace)

### 1. context/ShopContext.jsx  (maine nahi dekhi)
import ke saath: import { getSalePrice } from "../utils/pricing";
cartSubtotal jahan nikalta hai wahan `product.price` ki jagah `getSalePrice(product)`.
Misal: sum + product.price * qty  ->  sum + getSalePrice(product) * qty

### 2. components/HomeUi/ProductList.jsx (ya jahan ProductCard hai)
Imports mein add:
  import PriceTag from "./PriceTag";
  import { isOnSale, discountLabel } from "../../utils/pricing";
(agar file pages/ mein hai: "../components/HomeUi/PriceTag" aur "../utils/pricing")
Price line:
  <span className="text-lg font-black">Rs. {product.price}</span>
-> <PriceTag product={product} />
Image ke andar, "Out of stock" se pehle badge:
  {isOnSale(product) && (
    <span className="absolute bottom-3 right-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-extrabold text-white">
      {discountLabel(product)}
    </span>
  )}

### 3. pages/Product.jsx
Imports:
  import PriceTag from "../components/HomeUi/PriceTag";
  import useCountdown from "../hooks/useCountdown";
  import { isOnSale, discountLabel } from "../utils/pricing";
Component ke upar (hooks `if (loading)` se PEHLE honi chahiye) `const product = useMemo(...)` ke neeche:
  const sale = useCountdown(product && isOnSale(product) ? product.saleEndsAt : null);
Price line:
  <p className="mt-5 text-4xl font-black">Rs. {product.price}</p>
->
  <div className="mt-5 flex flex-wrap items-center gap-3">
    <PriceTag product={product} className="text-4xl font-black" oldClassName="text-xl" />
    {isOnSale(product) && (
      <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-extrabold text-white">{discountLabel(product)}</span>
    )}
  </div>
  {sale && !sale.done && isOnSale(product) && (
    <p className="mt-2 text-sm font-bold text-red-600">
      Sale khatam hone mein: {sale.days > 0 && `${sale.days}d `}{String(sale.hours).padStart(2,"0")}:{String(sale.minutes).padStart(2,"0")}:{String(sale.seconds).padStart(2,"0")}
    </p>
  )}
Related products mein: <p className="text-sm font-black">Rs. {p.price}</p> -> <PriceTag product={p} className="text-sm font-black" oldClassName="text-xs" />

### 4. admin/CreateProduct.jsx  (jo file maine dekhi uski API_URL localhost hai; aap ki live wali mein BASE_URL ho sakta hai, usay mat chhedein)
emptyForm mein add:  discountPercentage: "", saleEndsAt: "",
handleSubmit mein, data.append("stock"...) ke baad:
  data.append("discountPercentage", form.discountPercentage || 0);
  data.append("saleEndsAt", form.saleEndsAt || "");
Form mein Price/Stock wali grid ke neeche:
  <div className="grid grid-cols-2 gap-3">
    <div className="space-y-1.5">
      <label htmlFor="discountPercentage" className={labelClass}>Discount % <span className="font-normal opacity-70">(optional)</span></label>
      <input id="discountPercentage" name="discountPercentage" type="number" min={0} max={90} value={form.discountPercentage} onChange={ChangeHadler} placeholder="e.g. 20" className={inputClass} />
    </div>
    <div className="space-y-1.5">
      <label htmlFor="saleEndsAt" className={labelClass}>Sale ends</label>
      <input id="saleEndsAt" name="saleEndsAt" type="date" value={form.saleEndsAt} onChange={ChangeHadler} className={inputClass} />
    </div>
  </div>
(Edit product page ho to wahan bhi yehi 2 fields.)

### 5. pages/Home.jsx  (maine nahi dekhi)
import SaleBanner from "../components/HomeUi/SaleBanner";
import DealsSection from "../components/HomeUi/DealsSection";
Hero ke neeche: <SaleBanner /> <DealsSection />

### 6. App.jsx
import Coupons from "./admin/Coupons";
Baqi admin routes jaisa hi:
  <Route path="/admin/coupons" element={<ProtectedRoute adminOnly><Coupons /></ProtectedRoute>} />

### 7. Navigation: admin menu mein "Coupons" link -> /admin/coupons
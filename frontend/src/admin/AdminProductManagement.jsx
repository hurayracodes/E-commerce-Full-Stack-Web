import { ArrowRight, List, Package, PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";

const ACTIONS = [
  {
    title: "Product list",
    description: "Browse the products currently available in your store.",
    to: "/admin/products/list",
    icon: List,
    action: "View products",
  },
  {
    title: "Create product",
    description: "Add a product with its images, price, stock, and details.",
    to: "/admin/products/create",
    icon: PlusCircle,
    action: "Add a product",
  },
];

function AdminProductManagement() {
  return (
    <main className="min-h-screen bg-white px-4 py-8 text-neutral-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <Package className="h-7 w-7 text-[#8a0d00]" />
            <h1 className="text-3xl font-black">Product Management</h1>
          </div>
          <p className="mt-2 text-sm text-neutral-500">
            Manage your product catalogue from one place.
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2" aria-label="Product actions">
          {ACTIONS.map(({ title, description, to, icon: Icon, action }) => (
            <Link
              key={to}
              to={to}
              className="group flex min-h-56 flex-col rounded-2xl bg-[#0a0a0a] p-6 text-white transition-colors hover:bg-neutral-900"
            >
              <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-[#8a0d00]">
                <Icon className="h-6 w-6" />
              </span>
              <h2 className="text-xl font-black">{title}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-white/65">
                {description}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-white">
                {action}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}

export default AdminProductManagement;

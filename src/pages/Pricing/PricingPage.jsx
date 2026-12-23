import { Link } from "react-router-dom";

const FEATURES = [
  ["Point of Sale", "Fast selling, barcode scanning, and receipt printing"],
  ["Products and Inventory", "Stock count, variants, and categories"],
  ["Purchasing", "Purchase orders and supplier records"],
  ["Customers", "Customer names and purchase history"],
  ["Reports", "Daily sales and stock movement"],
  ["Promotions", "Discounts and special prices"],
  ["Branches", "More than one store in one system"],
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAF8] px-4 pb-16 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="py-8 text-center sm:py-12">
          <h1 className="text-4xl font-semibold tracking-[-0.05em] text-[#17241C] sm:text-5xl">
            One license for your store.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#59645C] sm:text-lg">
            You buy the Ximo POS license once. The price depends on your store
            and the features you need.
          </p>
          <Link
            to="/contact"
            className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-[#164F34]"
          >
            Contact us for price
          </Link>
        </header>

        <section
          aria-labelledby="features"
          className="rounded-card border border-[#DDE8E0] bg-white"
        >
          <h2
            id="features"
            className="border-b border-[#EDF1EE] px-5 py-4 text-lg font-semibold text-[#17241C] sm:px-6"
          >
            Features you can choose
          </h2>
          <ul className="divide-y divide-[#EDF1EE]">
            {FEATURES.map(([name, detail]) => (
              <li key={name} className="px-5 py-4 sm:px-6">
                <p className="text-sm font-semibold text-[#25352B]">{name}</p>
                <p className="mt-1 text-sm text-[#68736A]">{detail}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

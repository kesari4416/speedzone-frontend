import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, X, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";

const PAGE_SIZE = 12;

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [facets, setFacets] = useState({ brands: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  const vehicle_type = params.get("vehicle_type") || "";
  const category = params.get("category") || "";
  const brand = params.get("brand") || "";
  const sort = params.get("sort") || "newest";
  const q = params.get("q") || "";
  const min_price = params.get("min_price") || "";
  const max_price = params.get("max_price") || "";
  const page = parseInt(params.get("page") || "1", 10);

  useEffect(() => {
    api.get("/products/facets").then(({ data }) => setFacets(data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const queryParams = { page, page_size: PAGE_SIZE };
    if (vehicle_type) queryParams.vehicle_type = vehicle_type;
    if (category) queryParams.category = category;
    if (brand) queryParams.brand = brand;
    if (sort) queryParams.sort = sort;
    if (q) queryParams.q = q;
    if (min_price) queryParams.min_price = min_price;
    if (max_price) queryParams.max_price = max_price;
    api.get("/products", { params: queryParams })
      .then(({ data }) => { setProducts(data.items || []); setTotal(data.total || 0); })
      .finally(() => setLoading(false));
  }, [vehicle_type, category, brand, sort, q, min_price, max_price, page]);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    if (k !== "page") next.delete("page");
    setParams(next, { replace: true });
  };

  const goPage = (n) => {
    const next = new URLSearchParams(params);
    if (n <= 1) next.delete("page"); else next.set("page", String(n));
    setParams(next, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearAll = () => setParams({}, { replace: true });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const activeFilters = useMemo(() => {
    const out = [];
    if (vehicle_type) out.push(["vehicle_type", vehicle_type]);
    if (category) out.push(["category", category]);
    if (brand) out.push(["brand", brand]);
    if (q) out.push(["q", q]);
    if (min_price) out.push(["min_price", `≥ ₹${min_price}`]);
    if (max_price) out.push(["max_price", `≤ ₹${max_price}`]);
    return out;
  }, [vehicle_type, category, brand, q, min_price, max_price]);

  const Filters = (
    <div className="space-y-6">
      <FilterGroup label="Vehicle">
        <div className="grid grid-cols-3 gap-2">
          {["", "bike", "car"].map((v) => (
            <button
              key={v || "all"}
              data-testid={`filter-vehicle-${v || "all"}`}
              onClick={() => setParam("vehicle_type", v)}
              className={`border rounded-md px-3 py-2 text-xs font-medium transition-colors ${vehicle_type === v ? "bg-[#E53935] text-white border-[#E53935]" : "border-gray-200 text-gray-700 hover:border-[#E53935] hover:text-[#E53935]"}`}
            >
              {v ? v.charAt(0).toUpperCase() + v.slice(1) : "All"}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Category">
        <div className="space-y-1 max-h-48 overflow-y-auto">
          <CheckOption label="All categories" checked={!category} onChange={() => setParam("category", "")} testid="filter-cat-all" />
          {facets.categories.map((c) => (
            <CheckOption key={c} label={c} checked={category === c} onChange={() => setParam("category", category === c ? "" : c)} testid={`filter-cat-${c.toLowerCase().replace(/\s+/g, "-")}`} />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Brand">
        <div className="space-y-1 max-h-48 overflow-y-auto">
          <CheckOption label="All brands" checked={!brand} onChange={() => setParam("brand", "")} testid="filter-brand-all" />
          {facets.brands.map((b) => (
            <CheckOption key={b} label={b} checked={brand === b} onChange={() => setParam("brand", brand === b ? "" : b)} testid={`filter-brand-${b.toLowerCase().replace(/\s+/g, "-")}`} />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Price (₹)">
        <div className="grid grid-cols-2 gap-2">
          <input data-testid="filter-min-price" type="number" defaultValue={min_price} onBlur={(e) => setParam("min_price", e.target.value)} placeholder="Min" className="border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#E53935]" />
          <input data-testid="filter-max-price" type="number" defaultValue={max_price} onBlur={(e) => setParam("max_price", e.target.value)} placeholder="Max" className="border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#E53935]" />
        </div>
      </FilterGroup>
    </div>
  );

  return (
    <div data-testid="catalog-page" className="bg-[#FAFAFA] min-h-screen">
      {/* Page heading */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <nav className="text-xs text-gray-500 mb-2">Home / <span className="text-gray-900">{vehicle_type ? (vehicle_type === "bike" ? "Bike Accessories" : "Car Accessories") : "All Products"}</span></nav>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-gray-900">
                {q ? `Search: "${q}"` : vehicle_type === "bike" ? "Bike Accessories" : vehicle_type === "car" ? "Car Accessories" : "All Products"}
              </h1>
              <div className="text-sm text-gray-500 mt-1">{total} products{totalPages > 1 ? ` · page ${page} of ${totalPages}` : ""}</div>
            </div>
            <div className="flex items-center gap-2">
              <button data-testid="catalog-mobile-filters" onClick={() => setFilterOpen(true)} className="lg:hidden inline-flex items-center gap-1.5 border border-gray-200 rounded-md px-3 py-2 text-sm font-medium">
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </button>
              <select
                data-testid="catalog-sort-select"
                value={sort}
                onChange={(e) => setParam("sort", e.target.value)}
                className="border border-gray-200 rounded-md text-sm px-3 py-2 focus:outline-none focus:border-[#E53935] bg-white"
              >
                <option value="newest">Newest</option>
                <option value="rating">Top Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
          {/* Desktop sidebar */}
          <aside data-testid="catalog-filters" className="hidden lg:block bg-white rounded-lg border border-gray-200 p-5 h-fit sticky top-32">
            <div className="flex items-center justify-between mb-5">
              <div className="text-sm font-semibold text-gray-900 flex items-center gap-2"><Filter className="w-4 h-4" /> Filters</div>
              {activeFilters.length > 0 && <button onClick={clearAll} data-testid="catalog-clear-filters" className="text-xs font-medium text-[#E53935] hover:underline">Clear all</button>}
            </div>
            <input
              data-testid="catalog-search-input"
              defaultValue={q}
              onBlur={(e) => setParam("q", e.target.value)}
              placeholder="Search products…"
              className="w-full mb-6 border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#E53935]"
            />
            {Filters}
          </aside>

          {/* Mobile filter drawer */}
          {filterOpen && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black/40" onClick={() => setFilterOpen(false)}>
              <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white p-5 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-base font-semibold flex items-center gap-2"><Filter className="w-4 h-4" /> Filters</div>
                  <button onClick={() => setFilterOpen(false)} className="p-1 text-gray-500"><X className="w-5 h-5" /></button>
                </div>
                <input defaultValue={q} onBlur={(e) => setParam("q", e.target.value)} placeholder="Search products…" className="w-full mb-6 border border-gray-200 rounded-md px-3 py-2 text-sm" />
                {Filters}
                <button onClick={() => setFilterOpen(false)} className="mt-6 w-full bg-[#E53935] text-white py-2.5 rounded-md font-medium">Apply</button>
              </div>
            </div>
          )}

          {/* Products */}
          <div>
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {activeFilters.map(([k, v]) => (
                  <button key={k} onClick={() => setParam(k, "")} className="inline-flex items-center gap-1 bg-white border border-gray-200 rounded-full px-3 py-1 text-xs hover:border-[#E53935] hover:text-[#E53935]">
                    {v} <X className="w-3 h-3" />
                  </button>
                ))}
                <button onClick={clearAll} className="text-xs font-medium text-[#E53935] hover:underline ml-1">Clear all</button>
              </div>
            )}
            {loading ? (
              <div data-testid="catalog-loading" className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <div key={i} className="bg-white border border-gray-100 rounded-lg aspect-[3/4] animate-pulse" />)}
              </div>
            ) : products.length === 0 ? (
              <div data-testid="catalog-empty" className="bg-white border border-gray-200 rounded-lg p-12 text-center text-gray-500">
                No products match these filters. <button onClick={clearAll} className="text-[#E53935] hover:underline ml-1">Clear filters</button>
              </div>
            ) : (
              <>
                <div data-testid="catalog-grid" className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
                  {products.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
                {totalPages > 1 && (
                  <div data-testid="catalog-pagination" className="flex items-center justify-center gap-1 mt-10">
                    <button data-testid="page-prev" disabled={page <= 1} onClick={() => goPage(page - 1)} className="bg-white border border-gray-200 rounded-md p-2 hover:border-[#E53935] disabled:opacity-30 disabled:cursor-not-allowed"><ChevronLeft className="w-4 h-4" /></button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        data-testid={`page-${n}`}
                        onClick={() => goPage(n)}
                        className={`w-9 h-9 rounded-md text-sm font-medium ${n === page ? "bg-[#E53935] text-white" : "bg-white border border-gray-200 text-gray-700 hover:border-[#E53935]"}`}
                      >
                        {n}
                      </button>
                    ))}
                    <button data-testid="page-next" disabled={page >= totalPages} onClick={() => goPage(page + 1)} className="bg-white border border-gray-200 rounded-md p-2 hover:border-[#E53935] disabled:opacity-30 disabled:cursor-not-allowed"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const FilterGroup = ({ label, children }) => (
  <div>
    <div className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-3">{label}</div>
    {children}
  </div>
);

const CheckOption = ({ label, checked, onChange, testid }) => (
  <label className="flex items-center gap-2 cursor-pointer py-1 group">
    <input type="checkbox" checked={checked} onChange={onChange} data-testid={testid} className="rounded border-gray-300 text-[#E53935] focus:ring-[#E53935]" />
    <span className="text-sm text-gray-700 group-hover:text-[#E53935]">{label}</span>
  </label>
);

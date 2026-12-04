"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BadgePercent,
  Boxes,
  LogOut,
  Plus,
  Settings2,
  Store,
  Utensils,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { AdminCustomers } from "@/components/admin-customers";
import { dayNames, formatIDR } from "@/lib/format";
import type { Category, Product } from "@/lib/data/menu";
import type { Discount, DiscountScope, DiscountType } from "@/lib/data/discounts";
import { useCatalog } from "@/lib/store/catalog";
import { useSettings, normalizeInstagram, normalizeWhatsapp, type SiteSettings } from "@/lib/store/settings";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useProducts, useAllCategories } from "@/lib/use-products";
import { useLocale, useT } from "@/lib/use-t";

type AdminTab = "general" | "menu" | "categories" | "customers" | "discounts";

const categorySlug = (value: string) =>
  value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

export function AdminPanel() {
  const t = useT();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("general");
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const syncError = useCatalog((state) => state.syncError);

  const tabs: { id: AdminTab; label: string; icon: typeof Store }[] = [
    { id: "general", label: t("admin.tabGeneral"), icon: Settings2 },
    { id: "menu", label: t("admin.tabMenu"), icon: Utensils },
    { id: "categories", label: t("admin.tabCategories"), icon: Boxes },
    { id: "customers", label: t("admin.tabCustomers"), icon: Users },
    { id: "discounts", label: t("admin.tabDiscounts"), icon: BadgePercent },
  ];

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Could not sign out admin.", error);
      setNotice({ text: t("admin.saveError"), error: true });
      setSigningOut(false);
      return;
    }
    router.refresh();
  };

  return (
    <div className="container-page py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand">
            <Store className="size-3.5" />
            Osidura Food
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">{t("admin.title")}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">{t("admin.subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold hover:bg-surface-muted disabled:opacity-60"
        >
          <LogOut className="size-4" />
          {t("admin.logout")}
        </button>
      </header>

      <div className="grid gap-5 lg:grid-cols-[210px_minmax(0,1fr)]">
        <nav
          aria-label={t("admin.title")}
          className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible"
        >
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setNotice(null);
              }}
              aria-current={tab === id ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors",
                tab === id
                  ? "bg-brand text-white"
                  : "text-muted hover:bg-surface-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {syncError && (
            <p role="alert" className="mb-4 rounded-xl border border-brand/30 bg-brand-soft px-3 py-2.5 text-sm text-brand">
              {t("admin.databaseDesc")}
            </p>
          )}
          {notice && (
            <p
              role={notice.error ? "alert" : "status"}
              className={cn(
                "mb-4 rounded-xl border px-3 py-2.5 text-sm font-medium",
                notice.error
                  ? "border-brand/30 bg-brand-soft text-brand"
                  : "border-success/30 bg-success/10 text-success",
              )}
            >
              {notice.text}
            </p>
          )}

          {tab === "general" && <GeneralSettings onNotice={setNotice} />}
          {tab === "menu" && <MenuManager onNotice={setNotice} />}
          {tab === "categories" && <CategoryManager onNotice={setNotice} />}
          {tab === "customers" && <AdminCustomers />}
          {tab === "discounts" && <DiscountManager onNotice={setNotice} />}
        </div>
      </div>
    </div>
  );
}

type NoticeSetter = (notice: { text: string; error: boolean } | null) => void;

function GeneralSettings({ onNotice }: { onNotice: NoticeSetter }) {
  const t = useT();
  const locale = useLocale();
  const current = useSettings();
  const [draft, setDraft] = useState<SiteSettings>(() => ({
    name: current.name,
    tagline: current.tagline,
    address: current.address,
    city: current.city,
    whatsapp: current.whatsapp,
    instagram: current.instagram,
    mapsUrl: current.mapsUrl,
    openHours: current.openHours,
  }));
  const [pending, setPending] = useState(false);

  useEffect(
    () =>
      useSettings.subscribe((state) => {
        setDraft({
          name: state.name,
          tagline: state.tagline,
          address: state.address,
          city: state.city,
          whatsapp: state.whatsapp,
          instagram: state.instagram,
          mapsUrl: state.mapsUrl,
          openHours: state.openHours,
        });
      }),
    [],
  );

  const patch = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    setDraft((state) => ({ ...state, [key]: value }));

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onNotice(null);
    setPending(true);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onNotice({ text: t("admin.authNotConfigured"), error: true });
      setPending(false);
      return;
    }

    const whatsapp = normalizeWhatsapp(draft.whatsapp);
    if (
      !draft.name.trim() ||
      !draft.address.trim() ||
      !draft.city.trim() ||
      !draft.mapsUrl.trim() ||
      whatsapp.length < 8
    ) {
      onNotice({ text: t("admin.saveError"), error: true });
      setPending(false);
      return;
    }

    const normalized = {
      ...draft,
      whatsapp,
      instagram: normalizeInstagram(draft.instagram),
    };
    const { error } = await supabase
      .from("site_settings")
      .update({
        name: normalized.name,
        tagline: normalized.tagline,
        address: normalized.address,
        city: normalized.city,
        whatsapp: normalized.whatsapp,
        instagram: normalized.instagram,
        maps_url: normalized.mapsUrl,
      })
      .eq("id", 1);
    setPending(false);
    if (error) {
      console.error("Could not save site settings.", error);
      onNotice({ text: t("admin.saveError"), error: true });
      return;
    }
    useSettings.getState().setSettings(normalized);
    setDraft(normalized);
    onNotice({ text: t("admin.saveSuccess"), error: false });
  };

  const textField = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    options: { multiline?: boolean; type?: string; required?: boolean } = {},
  ) => (
    <label className="flex flex-col gap-1.5 text-xs font-semibold">
      {label}
      {options.multiline ? (
        <textarea
          rows={3}
          required={options.required !== false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="resize-y rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
        />
      ) : (
        <input
          type={options.type ?? "text"}
          required={options.required !== false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
        />
      )}
    </label>
  );

  return (
    <form onSubmit={save} className="card-surface p-4 sm:p-5">
      <div className="mb-5">
        <h2 className="text-base font-semibold">{t("admin.generalTitle")}</h2>
        <p className="mt-1 text-sm text-muted">{t("admin.generalDesc")}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {textField(t("admin.storeName"), draft.name, (value) => patch("name", value))}
        {textField(t("admin.city"), draft.city, (value) => patch("city", value))}
        {textField(t("admin.taglineId"), draft.tagline.id, (value) =>
          patch("tagline", { ...draft.tagline, id: value }),
        )}
        {textField(t("admin.taglineEn"), draft.tagline.en, (value) =>
          patch("tagline", { ...draft.tagline, en: value }),
        )}
        {textField(t("admin.whatsapp"), draft.whatsapp, (value) => patch("whatsapp", value), {
          type: "tel",
        })}
        {textField(t("admin.instagram"), draft.instagram, (value) => patch("instagram", value), {
          required: false,
        })}
        <div className="sm:col-span-2">
          {textField(t("admin.address"), draft.address, (value) => patch("address", value), {
            multiline: true,
          })}
        </div>
        <div className="sm:col-span-2">
          {textField(t("admin.mapsUrl"), draft.mapsUrl, (value) => patch("mapsUrl", value), {
            type: "url",
          })}
        </div>
      </div>
      <div className="mt-5 border-t border-border pt-4">
        <h3 className="mb-3 text-sm font-semibold">{t("section.hours")}</h3>
        <div className="space-y-2">
          {draft.openHours.map((hours, index) => (
            <div key={hours.day} className="grid grid-cols-[minmax(5rem,1fr)_1fr_1fr] items-center gap-2">
              <span className="text-xs font-medium text-muted">{dayNames[hours.day][locale]}</span>
              <label className="flex items-center gap-2 text-[10px] text-muted">
                {t("admin.openTime")}
                <input
                  type="time"
                  value={hours.open}
                  onChange={(event) =>
                    patch(
                      "openHours",
                      draft.openHours.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, open: event.target.value } : item,
                      ),
                    )
                  }
                  className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-2 py-1.5 text-xs text-foreground"
                />
              </label>
              <label className="flex items-center gap-2 text-[10px] text-muted">
                {t("admin.closeTime")}
                <input
                  type="time"
                  value={hours.close}
                  onChange={(event) =>
                    patch(
                      "openHours",
                      draft.openHours.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, close: event.target.value } : item,
                      ),
                    )
                  }
                  className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-2 py-1.5 text-xs text-foreground"
                />
              </label>
            </div>
          ))}
        </div>
      </div>
      <SaveButton pending={pending} />
    </form>
  );
}

function MenuManager({ onNotice }: { onNotice: NoticeSetter }) {
  const t = useT();
  const products = useProducts();
  const categories = useAllCategories();
  const updateProduct = useCatalog((state) => state.updateProduct);
  const addProduct = useCatalog((state) => state.addProduct);
  const removeProduct = useCatalog((state) => state.removeProduct);
  const discounts = useCatalog((state) => state.discounts);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [pending, setPending] = useState(false);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) =>
      (!categoryFilter || product.category === categoryFilter) &&
      (!needle ||
        product.name.id.toLowerCase().includes(needle) ||
        product.name.en.toLowerCase().includes(needle)),
    );
  }, [products, query, categoryFilter]);

  const openNewProduct = () => {
    setCreating(true);
    setEditingProduct({
      id: "",
      slug: "",
      category: categories[0]?.id ?? "",
      name: { id: "", en: "" },
      description: { id: "", en: "" },
      price: 0,
      promoPrice: null,
      image: "/logo.png",
      available: true,
      tags: [],
    });
  };

  const openEditProduct = (product: Product) => {
    setCreating(false);
    setEditingProduct({
      ...product,
      name: { ...product.name },
      description: { ...product.description },
    });
  };

  const closeEditor = () => {
    setEditingProduct(null);
    setCreating(false);
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingProduct) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onNotice({ text: t("admin.authNotConfigured"), error: true });
      return;
    }
    if (
      !editingProduct.name.id.trim() ||
      !editingProduct.image.trim() ||
      !categories.some((category) => category.id === editingProduct.category) ||
      !Number.isInteger(editingProduct.price) ||
      editingProduct.price < 0
    ) {
      onNotice({ text: t("admin.saveError"), error: true });
      return;
    }

    const id = creating ? crypto.randomUUID() : editingProduct.id;
    const product: Product = {
      ...editingProduct,
      id,
      slug: creating
        ? `${categorySlug(editingProduct.name.id) || "menu"}-${id.slice(0, 6)}`
        : editingProduct.slug,
      name: {
        id: editingProduct.name.id.trim(),
        en: editingProduct.name.en.trim() || editingProduct.name.id.trim(),
      },
      image: editingProduct.image.trim(),
    };
    setPending(true);
    onNotice(null);
    try {
      const values = {
        slug: product.slug,
        category_id: product.category,
        name: product.name,
        description: product.description,
        price: product.price,
        image: product.image,
        available: product.available,
      };
      const { error } = creating
        ? await supabase.from("products").insert({
            id: product.id,
            ...values,
            promo_price: null,
            tags: product.tags,
          })
        : await supabase.from("products").update(values).eq("id", product.id);
      if (error) throw error;

      if (creating) addProduct(product);
      else updateProduct(product);
      closeEditor();
      onNotice({ text: t("admin.saveSuccess"), error: false });
    } catch (error) {
      console.error("Could not save menu item.", error);
      onNotice({ text: t("admin.saveError"), error: true });
    } finally {
      setPending(false);
    }
  };

  const deleteProduct = async (product: Product) => {
    if (discounts.some((discount) => discount.scope === "product" && discount.targetId === product.id)) {
      onNotice({ text: t("admin.productHasDiscount"), error: true });
      return;
    }
    if (!window.confirm(`${t("admin.confirmDeleteProduct")} “${product.name.id}”?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onNotice({ text: t("admin.authNotConfigured"), error: true });
      return;
    }
    setPending(true);
    onNotice(null);
    try {
      const { error } = await supabase.from("products").delete().eq("id", product.id);
      if (error) throw error;
      removeProduct(product.id);
      onNotice({ text: t("admin.saveSuccess"), error: false });
    } catch (error) {
      console.error("Could not delete menu item.", error);
      onNotice({ text: t("admin.saveError"), error: true });
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="card-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{t("admin.productsTitle")}</h2>
            <p className="mt-1 text-sm text-muted">{filtered.length} / {products.length} menu</p>
          </div>
          <button
            type="button"
            onClick={openNewProduct}
            disabled={categories.length === 0 || pending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
          >
            <Plus className="size-4" />
            {t("admin.addProduct")}
          </button>
        </div>
        <div className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("admin.search")}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand"
          />
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label={t("admin.filterCategory")}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand"
          >
            <option value="">{t("admin.allCategories")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name.id}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">{t("admin.product")}</th>
                <th className="px-4 py-3">{t("admin.category")}</th>
                <th className="px-4 py-3">{t("admin.price")}</th>
                <th className="px-4 py-3">{t("admin.status")}</th>
                <th className="px-4 py-3 text-right">{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{product.name.id}</p>
                    <p className="mt-0.5 text-xs text-muted">{product.name.en}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {categories.find((category) => category.id === product.category)?.name.id ?? product.category}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {product.promoPrice !== null ? (
                      <div className="flex flex-col items-start">
                        <span>{formatIDR(product.promoPrice)}</span>
                        <span className="text-xs font-normal text-muted line-through">{formatIDR(product.price)}</span>
                      </div>
                    ) : formatIDR(product.price)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "rounded-full px-2 py-1 text-xs font-semibold",
                      product.available ? "bg-success/10 text-success" : "bg-surface-muted text-muted",
                    )}>
                      {product.available ? t("admin.available") : t("product.soldOut")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(product)}
                        disabled={pending}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-surface-muted disabled:opacity-50"
                      >
                        {t("admin.edit")}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteProduct(product)}
                        disabled={pending}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft disabled:opacity-50"
                      >
                        {t("admin.delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted">
                    {t("admin.noProducts")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-editor-title"
            onSubmit={(event) => void saveProduct(event)}
            className="card-surface max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto p-5"
          >
            <h2 id="product-editor-title" className="text-lg font-semibold">
              {creating ? t("admin.createProductTitle") : t("admin.editProductTitle")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs font-semibold">
                {t("admin.nameId")}
                <input required value={editingProduct.name.id} onChange={(event) => setEditingProduct({ ...editingProduct, name: { ...editingProduct.name, id: event.target.value } })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold">
                {t("admin.nameEn")}
                <input value={editingProduct.name.en} onChange={(event) => setEditingProduct({ ...editingProduct, name: { ...editingProduct.name, en: event.target.value } })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold sm:col-span-2">
                {t("admin.descId")}
                <textarea rows={2} value={editingProduct.description.id} onChange={(event) => setEditingProduct({ ...editingProduct, description: { ...editingProduct.description, id: event.target.value } })} className="resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold sm:col-span-2">
                {t("admin.descEn")}
                <textarea rows={2} value={editingProduct.description.en} onChange={(event) => setEditingProduct({ ...editingProduct, description: { ...editingProduct.description, en: event.target.value } })} className="resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold">
                {t("admin.price")}
                <input required type="number" min={0} step={500} value={editingProduct.price} onChange={(event) => setEditingProduct({ ...editingProduct, price: Number(event.target.value) })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal tabular-nums outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold">
                {t("admin.category")}
                <select required value={editingProduct.category} onChange={(event) => setEditingProduct({ ...editingProduct, category: event.target.value })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand">
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name.id}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold sm:col-span-2">
                {t("admin.productImage")}
                <input required value={editingProduct.image} onChange={(event) => setEditingProduct({ ...editingProduct, image: event.target.value })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand" />
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium sm:col-span-2">
                <input type="checkbox" checked={editingProduct.available} onChange={(event) => setEditingProduct({ ...editingProduct, available: event.target.checked })} className="size-4 accent-[var(--brand)]" />
                {t("admin.available")}
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button type="button" onClick={closeEditor} disabled={pending} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-surface-muted disabled:opacity-50">
                {t("common.close")}
              </button>
              <button type="submit" disabled={pending} className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50">
                {pending ? t("admin.saving") : t("admin.saveChanges")}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

function CategoryManager({ onNotice }: { onNotice: NoticeSetter }) {
  const t = useT();
  const categories = useAllCategories();
  const products = useProducts();
  const discounts = useCatalog((state) => state.discounts);
  const updateCategory = useCatalog((state) => state.updateCategory);
  const addCategory = useCatalog((state) => state.addCategory);
  const removeCategory = useCatalog((state) => state.removeCategory);
  const [drafts, setDrafts] = useState<Record<string, Category>>({});
  const [nameId, setNameId] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [icon, setIcon] = useState("🍽️");
  const [pending, setPending] = useState(false);
  const [savingId, setSavingId] = useState("");

  const createCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return onNotice({ text: t("admin.authNotConfigured"), error: true });
    setPending(true);
    const baseId = categorySlug(nameId);
    const id = categories.some((category) => category.id === baseId)
      ? `${baseId}-${crypto.randomUUID().slice(0, 6)}`
      : baseId;
    if (!id) {
      setPending(false);
      return onNotice({ text: t("admin.saveError"), error: true });
    }
    const category: Category = {
      id,
      name: { id: nameId.trim(), en: nameEn.trim() || nameId.trim() },
      description: { id: "", en: "" },
      icon: icon.trim() || "🍽️",
      active: true,
    };
    const { error } = await supabase.from("categories").insert({
      ...category,
      active: true,
      sort_order: categories.length,
    });
    setPending(false);
    if (error) {
      console.error("Could not create category.", error);
      return onNotice({ text: t("admin.saveError"), error: true });
    }
    addCategory(category);
    setNameId("");
    setNameEn("");
    onNotice({ text: t("admin.saveSuccess"), error: false });
  };

  const saveCategory = async (category: Category) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return onNotice({ text: t("admin.authNotConfigured"), error: true });
    setSavingId(category.id);
    const { error } = await supabase
      .from("categories")
      .update({
        name: category.name,
        description: category.description,
        icon: category.icon,
        active: category.active !== false,
      })
      .eq("id", category.id);
    setSavingId("");
    if (error) {
      console.error("Could not save category.", error);
      return onNotice({ text: t("admin.saveError"), error: true });
    }
    updateCategory(category);
    setDrafts((state) => {
      const next = { ...state };
      delete next[category.id];
      return next;
    });
    onNotice({ text: t("admin.saveSuccess"), error: false });
  };

  const deleteCategory = async (category: Category) => {
    if (products.some((product) => product.category === category.id)) {
      return onNotice({ text: t("admin.categoryUsed"), error: true });
    }
    if (discounts.some((discount) => discount.scope === "category" && discount.targetId === category.id)) {
      return onNotice({ text: t("admin.categoryHasDiscount"), error: true });
    }
    if (!window.confirm(`${t("admin.delete")} “${category.name.id}”?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return onNotice({ text: t("admin.authNotConfigured"), error: true });
    const { error } = await supabase.from("categories").delete().eq("id", category.id);
    if (error) {
      console.error("Could not delete category.", error);
      return onNotice({ text: t("admin.saveError"), error: true });
    }
    removeCategory(category.id);
    onNotice({ text: t("admin.saveSuccess"), error: false });
  };

  return (
    <section className="space-y-4">
      <div className="card-surface p-4 sm:p-5">
        <h2 className="text-base font-semibold">{t("admin.categoriesTitle")}</h2>
        <form onSubmit={createCategory} className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <input required value={nameId} onChange={(event) => setNameId(event.target.value)} placeholder={t("admin.nameId")} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand" />
          <input value={nameEn} onChange={(event) => setNameEn(event.target.value)} placeholder={t("admin.nameEn")} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand" />
          <input value={icon} onChange={(event) => setIcon(event.target.value)} aria-label={t("admin.categoryIcon")} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-lg outline-none focus:border-brand" />
          <button type="submit" disabled={pending} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-60">
            <Plus className="size-4" />
            {t("admin.addCategory")}
          </button>
        </form>
      </div>

      {categories.map((original) => {
        const category = drafts[original.id] ?? original;
        const patch = (value: Partial<Category>) =>
          setDrafts((state) => ({ ...state, [original.id]: { ...category, ...value } }));
        return (
          <article key={category.id} className="card-surface flex flex-wrap items-end gap-3 p-4">
            <label className="flex w-16 flex-col gap-1 text-[11px] font-semibold text-muted">
              {t("admin.categoryIcon")}
              <input value={category.icon} onChange={(event) => patch({ icon: event.target.value })} className="rounded-lg border border-border bg-surface px-2 py-2 text-lg outline-none focus:border-brand" />
            </label>
            <label className="flex min-w-40 flex-1 flex-col gap-1 text-[11px] font-semibold text-muted">
              {t("admin.nameId")}
              <input value={category.name.id} onChange={(event) => patch({ name: { ...category.name, id: event.target.value } })} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal text-foreground outline-none focus:border-brand" />
            </label>
            <label className="flex min-w-40 flex-1 flex-col gap-1 text-[11px] font-semibold text-muted">
              {t("admin.nameEn")}
              <input value={category.name.en} onChange={(event) => patch({ name: { ...category.name, en: event.target.value } })} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal text-foreground outline-none focus:border-brand" />
            </label>
            <label className="inline-flex items-center gap-2 py-2 text-xs font-medium">
              <input type="checkbox" checked={category.active !== false} onChange={(event) => patch({ active: event.target.checked })} className="size-4 accent-[var(--brand)]" />
              {t("admin.categoryActive")}
            </label>
            <div className="flex w-full justify-end gap-2">
              {!products.some((product) => product.category === category.id) && (
                <button type="button" onClick={() => void deleteCategory(category)} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-brand hover:bg-brand-soft">
                  {t("admin.delete")}
                </button>
              )}
              <button type="button" onClick={() => void saveCategory(category)} disabled={savingId === category.id} className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-60">
                {savingId === category.id ? t("admin.saving") : t("admin.saveChanges")}
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}

function DiscountManager({ onNotice }: { onNotice: NoticeSetter }) {
  const t = useT();
  const locale = useLocale();
  const products = useProducts();
  const categories = useAllCategories();
  const discounts = useCatalog((state) => state.discounts);
  const setDiscounts = useCatalog((state) => state.setDiscounts);
  const [draft, setDraft] = useState<Discount | null>(null);
  const [creating, setCreating] = useState(false);
  const [pending, setPending] = useState(false);

  const openNewDiscount = () => {
    setCreating(true);
    setDraft({
      id: "",
      scope: "all",
      targetId: null,
      discountType: "percentage",
      value: 10,
      active: true,
    });
  };

  const closeEditor = () => {
    setDraft(null);
    setCreating(false);
  };

  const setScope = (scope: DiscountScope) => {
    setDraft((current) => {
      if (!current) return current;
      const targetId =
        scope === "all" ? null : scope === "category" ? categories[0]?.id ?? null : products[0]?.id ?? null;
      return { ...current, scope, targetId };
    });
  };

  const saveDiscount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;
    const targetId = draft.scope === "all" ? null : draft.targetId;
    if (
      !Number.isInteger(draft.value) ||
      draft.value <= 0 ||
      (draft.discountType === "percentage" && draft.value > 100) ||
      (draft.scope !== "all" && !targetId)
    ) {
      onNotice({ text: t("admin.saveError"), error: true });
      return;
    }

    const alreadyExists = discounts.some((discount) =>
      discount.id !== draft.id &&
      discount.scope === draft.scope &&
      discount.targetId === targetId,
    );
    if (alreadyExists) {
      onNotice({ text: t("admin.discountExists"), error: true });
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onNotice({ text: t("admin.authNotConfigured"), error: true });
      return;
    }
    const saved: Discount = { ...draft, id: creating ? crypto.randomUUID() : draft.id, targetId };
    setPending(true);
    onNotice(null);
    try {
      const values = {
        scope: saved.scope,
        target_id: saved.targetId,
        discount_type: saved.discountType,
        value: saved.value,
        active: saved.active,
      };
      const { error } = creating
        ? await supabase.from("discounts").insert({ id: saved.id, ...values })
        : await supabase.from("discounts").update(values).eq("id", saved.id);
      if (error) throw error;

      setDiscounts(
        creating
          ? [...discounts, saved]
          : discounts.map((discount) => discount.id === saved.id ? saved : discount),
      );
      closeEditor();
      onNotice({ text: t("admin.saveSuccess"), error: false });
    } catch (error) {
      console.error("Could not save discount rule.", error);
      onNotice({ text: t("admin.saveError"), error: true });
    } finally {
      setPending(false);
    }
  };

  const deleteDiscount = async (discount: Discount) => {
    if (!window.confirm(t("admin.confirmDeleteDiscount"))) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onNotice({ text: t("admin.authNotConfigured"), error: true });
      return;
    }
    setPending(true);
    onNotice(null);
    try {
      const { error } = await supabase.from("discounts").delete().eq("id", discount.id);
      if (error) throw error;
      setDiscounts(discounts.filter((item) => item.id !== discount.id));
      onNotice({ text: t("admin.saveSuccess"), error: false });
    } catch (error) {
      console.error("Could not delete discount rule.", error);
      onNotice({ text: t("admin.saveError"), error: true });
    } finally {
      setPending(false);
    }
  };

  const targetName = (discount: Discount) => {
    if (discount.scope === "all") return t("admin.allProducts");
    if (discount.scope === "category") {
      return categories.find((category) => category.id === discount.targetId)?.name[locale] ?? discount.targetId;
    }
    return products.find((product) => product.id === discount.targetId)?.name[locale] ?? discount.targetId;
  };

  return (
    <section className="space-y-4">
      <div className="card-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{t("admin.discountsTitle")}</h2>
            <p className="mt-1 text-sm text-muted">{t("admin.discountsDesc")}</p>
          </div>
          <button type="button" onClick={openNewDiscount} disabled={pending} className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50">
            <Plus className="size-4" />
            {t("admin.addDiscount")}
          </button>
        </div>
        <p className="mt-3 rounded-lg bg-surface-muted px-3 py-2 text-xs text-muted">{t("admin.discountPriority")}</p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">{t("admin.discountTarget")}</th>
                <th className="px-4 py-3">{t("admin.discountValue")}</th>
                <th className="px-4 py-3">{t("admin.status")}</th>
                <th className="px-4 py-3 text-right">{t("admin.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {discounts.map((discount) => (
                <tr key={discount.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{targetName(discount)}</p>
                    <p className="mt-0.5 text-xs text-muted">{t(`admin.discountScope.${discount.scope}`)}</p>
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {discount.discountType === "percentage"
                      ? `${discount.value}%`
                      : formatIDR(discount.value)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "rounded-full px-2 py-1 text-xs font-semibold",
                      discount.active ? "bg-success/10 text-success" : "bg-surface-muted text-muted",
                    )}>
                      {discount.active ? t("admin.active") : t("admin.inactive")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => { setCreating(false); setDraft({ ...discount }); }} disabled={pending} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-surface-muted disabled:opacity-50">
                        {t("admin.edit")}
                      </button>
                      <button type="button" onClick={() => void deleteDiscount(discount)} disabled={pending} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft disabled:opacity-50">
                        {t("admin.delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {discounts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted">
                    {t("admin.noDiscounts")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="discount-editor-title"
            onSubmit={(event) => void saveDiscount(event)}
            className="card-surface w-full max-w-lg space-y-4 p-5"
          >
            <h2 id="discount-editor-title" className="text-lg font-semibold">
              {creating ? t("admin.addDiscount") : t("admin.editDiscount")}
            </h2>
            <label className="flex flex-col gap-1.5 text-xs font-semibold">
              {t("admin.discountScopeLabel")}
              <select value={draft.scope} onChange={(event) => setScope(event.target.value as DiscountScope)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand">
                <option value="product">{t("admin.discountScope.product")}</option>
                <option value="category">{t("admin.discountScope.category")}</option>
                <option value="all">{t("admin.discountScope.all")}</option>
              </select>
            </label>
            {draft.scope !== "all" && (
              <label className="flex flex-col gap-1.5 text-xs font-semibold">
                {draft.scope === "product" ? t("admin.product") : t("admin.category")}
                <select required value={draft.targetId ?? ""} onChange={(event) => setDraft({ ...draft, targetId: event.target.value })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand">
                  <option value="" disabled>{t("admin.chooseTarget")}</option>
                  {draft.scope === "product"
                    ? products.map((product) => <option key={product.id} value={product.id}>{product.name[locale]}</option>)
                    : categories.map((category) => <option key={category.id} value={category.id}>{category.name[locale]}</option>)}
                </select>
              </label>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs font-semibold">
                {t("admin.discountType")}
                <select value={draft.discountType} onChange={(event) => setDraft({ ...draft, discountType: event.target.value as DiscountType })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal outline-none focus:border-brand">
                  <option value="percentage">{t("admin.discountType.percentage")}</option>
                  <option value="amount">{t("admin.discountType.amount")}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold">
                {draft.discountType === "percentage" ? t("admin.discountPercent") : t("admin.discountAmount")}
                <input required type="number" min={1} max={draft.discountType === "percentage" ? 100 : undefined} step={1} value={draft.value} onChange={(event) => setDraft({ ...draft, value: Number(event.target.value) })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal tabular-nums outline-none focus:border-brand" />
              </label>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} className="size-4 accent-[var(--brand)]" />
              {t("admin.active")}
            </label>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button type="button" onClick={closeEditor} disabled={pending} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-surface-muted disabled:opacity-50">
                {t("common.close")}
              </button>
              <button type="submit" disabled={pending} className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50">
                {pending ? t("admin.saving") : t("admin.saveChanges")}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

function SaveButton({ pending }: { pending: boolean }) {
  const t = useT();
  return (
    <div className="mt-5 flex justify-end">
      <button type="submit" disabled={pending} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-60">
        {pending ? t("admin.saving") : t("admin.saveChanges")}
      </button>
    </div>
  );
}


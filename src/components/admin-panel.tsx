"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BadgePercent,
  Boxes,
  Check,
  LogOut,
  Plus,
  Settings2,
  Store,
  Utensils,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { dayNames, formatIDR } from "@/lib/format";
import type { Category, Product } from "@/lib/data/menu";
import { useCatalog } from "@/lib/store/catalog";
import { useSettings, normalizeInstagram, normalizeWhatsapp, type SiteSettings } from "@/lib/store/settings";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useProducts, useAllCategories } from "@/lib/use-products";
import { useLocale, useT } from "@/lib/use-t";

type AdminTab = "general" | "menu" | "categories" | "discounts";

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
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, Product>>({});
  const [savingId, setSavingId] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newNameEn, setNewNameEn] = useState("");
  const [newCategory, setNewCategory] = useState(categories[0]?.id ?? "");
  const [newPrice, setNewPrice] = useState("");
  const [newImage, setNewImage] = useState("/logo.png");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) =>
      !needle ||
      product.name.id.toLowerCase().includes(needle) ||
      product.name.en.toLowerCase().includes(needle),
    );
  }, [products, query]);

  const saveProduct = async (product: Product) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return onNotice({ text: t("admin.authNotConfigured"), error: true });
    if (
      !product.name.id.trim() ||
      !product.name.en.trim() ||
      !product.image.trim() ||
      !Number.isInteger(product.price) ||
      product.price < 0
    ) {
      return onNotice({ text: t("admin.saveError"), error: true });
    }
    setSavingId(product.id);
    onNotice(null);
    const { error } = await supabase
      .from("products")
      .update({
        name: product.name,
        description: product.description,
        category_id: product.category,
        price: product.price,
        image: product.image,
        available: product.available,
      })
      .eq("id", product.id);
    setSavingId("");
    if (error) {
      console.error("Could not save menu item.", error);
      return onNotice({ text: t("admin.saveError"), error: true });
    }
    updateProduct(product);
    setDrafts((state) => {
      const next = { ...state };
      delete next[product.id];
      return next;
    });
    onNotice({ text: t("admin.saveSuccess"), error: false });
  };

  const addMenuProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    const price = Number(newPrice);
    if (!supabase || !newName.trim() || !newCategory || !Number.isInteger(price) || price < 0) {
      onNotice({ text: t("admin.saveError"), error: true });
      return;
    }
    setAdding(true);
    const id = crypto.randomUUID();
    const slugBase = categorySlug(newName) || "menu";
    const product: Product = {
      id,
      slug: `${slugBase}-${id.slice(0, 6)}`,
      category: newCategory,
      name: { id: newName.trim(), en: newNameEn.trim() || newName.trim() },
      description: { id: "", en: "" },
      price,
      promoPrice: null,
      image: newImage.trim() || "/logo.png",
      available: true,
      tags: [],
    };
    const { error } = await supabase.from("products").insert({
      id: product.id,
      slug: product.slug,
      category_id: product.category,
      name: product.name,
      description: product.description,
      price: product.price,
      promo_price: null,
      image: product.image,
      available: true,
      tags: [],
    });
    setAdding(false);
    if (error) {
      console.error("Could not create menu item.", error);
      onNotice({ text: t("admin.saveError"), error: true });
      return;
    }
    addProduct(product);
    setNewName("");
    setNewNameEn("");
    setNewPrice("");
    onNotice({ text: t("admin.saveSuccess"), error: false });
  };

  return (
    <section className="space-y-4">
      <div className="card-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{t("admin.productsTitle")}</h2>
            <p className="mt-1 text-sm text-muted">{products.length} menu</p>
          </div>
          <label className="flex min-w-48 flex-1 items-center gap-2 sm:max-w-xs">
            <span className="sr-only">{t("admin.search")}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("admin.search")}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
        </div>
        <form onSubmit={addMenuProduct} className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <input required value={newName} onChange={(event) => setNewName(event.target.value)} placeholder={t("admin.nameId")} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand" />
          <input value={newNameEn} onChange={(event) => setNewNameEn(event.target.value)} placeholder={t("admin.nameEn")} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand" />
          <select required value={newCategory} onChange={(event) => setNewCategory(event.target.value)} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand">
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name.id}</option>)}
          </select>
          <input required type="number" min={0} step={500} value={newPrice} onChange={(event) => setNewPrice(event.target.value)} placeholder={t("admin.price")} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand" />
          <button type="submit" disabled={adding || categories.length === 0} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50">
            <Plus className="size-4" />
            {t("admin.addProduct")}
          </button>
          <input value={newImage} onChange={(event) => setNewImage(event.target.value)} placeholder={t("admin.productImage")} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand sm:col-span-2 lg:col-span-3" />
        </form>
      </div>

      {filtered.map((original) => {
        const product = drafts[original.id] ?? original;
        const patch = (value: Partial<Product>) =>
          setDrafts((state) => ({ ...state, [original.id]: { ...product, ...value } }));
        const patchText = (key: "name" | "description", locale: "id" | "en", value: string) =>
          patch({ [key]: { ...product[key], [locale]: value } });

        return (
          <article key={product.id} className="card-surface p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
                {t("admin.nameId")}
                <input value={product.name.id} onChange={(event) => patchText("name", "id", event.target.value)} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal text-foreground outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
                {t("admin.nameEn")}
                <input value={product.name.en} onChange={(event) => patchText("name", "en", event.target.value)} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal text-foreground outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
                {t("admin.descId")}
                <textarea rows={2} value={product.description.id} onChange={(event) => patchText("description", "id", event.target.value)} className="resize-y rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal text-foreground outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
                {t("admin.descEn")}
                <textarea rows={2} value={product.description.en} onChange={(event) => patchText("description", "en", event.target.value)} className="resize-y rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal text-foreground outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
                {t("admin.price")}
                <input type="number" min={0} step={500} value={product.price} onChange={(event) => patch({ price: Number(event.target.value) })} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal tabular-nums text-foreground outline-none focus:border-brand" />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
                {t("admin.category")}
                <select value={product.category} onChange={(event) => patch({ category: event.target.value })} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal text-foreground outline-none focus:border-brand">
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name.id}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted sm:col-span-2">
                {t("admin.productImage")}
                <input value={product.image} onChange={(event) => patch({ image: event.target.value })} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal text-foreground outline-none focus:border-brand" />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={product.available} onChange={(event) => patch({ available: event.target.checked })} className="size-4 accent-[var(--brand)]" />
                {t("admin.available")}
              </label>
              <button type="button" onClick={() => void saveProduct(product)} disabled={savingId === product.id} className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-60">
                <Check className="size-3.5" />
                {savingId === product.id ? t("admin.saving") : t("admin.saveChanges")}
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}

function CategoryManager({ onNotice }: { onNotice: NoticeSetter }) {
  const t = useT();
  const categories = useAllCategories();
  const products = useProducts();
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
  const products = useProducts();
  const updateProduct = useCatalog((state) => state.updateProduct);
  const [values, setValues] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState("");

  const saveDiscount = async (product: Product) => {
    const raw = values[product.id] ?? (product.promoPrice === null ? "" : String(product.promoPrice));
    const promoPrice = raw.trim() === "" ? null : Number(raw);
    if (promoPrice !== null && (!Number.isInteger(promoPrice) || promoPrice <= 0 || promoPrice >= product.price)) {
      return onNotice({ text: t("admin.saveError"), error: true });
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return onNotice({ text: t("admin.authNotConfigured"), error: true });
    setSavingId(product.id);
    const { error } = await supabase
      .from("products")
      .update({ promo_price: promoPrice })
      .eq("id", product.id);
    setSavingId("");
    if (error) {
      console.error("Could not update product promotion.", error);
      return onNotice({ text: t("admin.saveError"), error: true });
    }
    updateProduct({ ...product, promoPrice });
    setValues((state) => {
      const next = { ...state };
      delete next[product.id];
      return next;
    });
    onNotice({ text: t("admin.saveSuccess"), error: false });
  };

  return (
    <section className="card-surface p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold">{t("admin.discountsTitle")}</h2>
        <p className="mt-1 text-sm text-muted">{t("admin.discountsDesc")}</p>
      </div>
      <div className="divide-y divide-border">
        {products.map((product) => {
          const value = values[product.id] ?? (product.promoPrice === null ? "" : String(product.promoPrice));
          return (
            <div key={product.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-40 flex-1">
                <p className="text-sm font-semibold">{product.name.id}</p>
                <p className="mt-0.5 text-xs text-muted">{formatIDR(product.price)}</p>
              </div>
              <label className="flex flex-col gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                {t("admin.promo")}
                <input
                  type="number"
                  min={1}
                  max={product.price - 1}
                  step={500}
                  value={value}
                  placeholder={t("admin.noDiscount")}
                  onChange={(event) => setValues((state) => ({ ...state, [product.id]: event.target.value }))}
                  className="w-36 rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-normal tabular-nums text-foreground outline-none focus:border-brand"
                />
              </label>
              <button type="button" onClick={() => void saveDiscount(product)} disabled={savingId === product.id} className="self-end rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-60">
                {savingId === product.id ? t("admin.saving") : t("admin.saveChanges")}
              </button>
            </div>
          );
        })}
      </div>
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


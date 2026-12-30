import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowUpLeft, Menu, X, Search,
  ChevronDown, Package, Layers, Image as ImageIcon, MessageCircle,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { siteConfig } from "../config/site";
import { filterProducts } from "./catalogue";

type Product = {
  id: string;
  name: string;
  nameEn: string;
  category: string;
  description: string;
  image: string;
};

const categories = [
  { id: "all", label: "همه محصولات" },
  { id: "decks", label: "دک و ست کامل" },
  { id: "shoes", label: "کفش" },
  { id: "wheels", label: "چرخ" },
  { id: "protection", label: "تجهیزات ایمنی" },
  { id: "apparel", label: "پوشاک" },
  { id: "accessories", label: "لوازم جانبی" },
];

const products: Product[] = [
  { id: "sample-01", name: "دک اسکیت", nameEn: "SKATEBOARD DECK", category: "decks", description: "این متن نمونه است و پس از دریافت مشخصات واقعی محصول تکمیل می‌شود.", image: "/skate-shop-new/IMG_1085.jpeg" },
  { id: "sample-02", name: "ست کامل اسکیت", nameEn: "COMPLETE SETUP", category: "decks", description: "این متن نمونه است و پس از دریافت مشخصات واقعی محصول تکمیل می‌شود.", image: "/skate-shop-new/IMG_1086.jpeg" },
  { id: "sample-03", name: "کفش اسکیت", nameEn: "SKATE SHOES", category: "shoes", description: "این متن نمونه است و پس از دریافت مشخصات واقعی محصول تکمیل می‌شود.", image: "/skate-shop-new/IMG_1087.jpeg" },
  { id: "sample-04", name: "چرخ اسکیت", nameEn: "SKATE WHEELS", category: "wheels", description: "این متن نمونه است و پس از دریافت مشخصات واقعی محصول تکمیل می‌شود.", image: "/skate-shop-new/IMG_1088.jpeg" },
  { id: "sample-05", name: "تجهیزات ایمنی", nameEn: "PROTECTIVE GEAR", category: "protection", description: "این متن نمونه است و پس از دریافت مشخصات واقعی محصول تکمیل می‌شود.", image: "/skate-shop-new/IMG_1089.jpeg" },
  { id: "sample-06", name: "پوشاک اسکیت", nameEn: "SKATE APPAREL", category: "apparel", description: "این متن نمونه است و پس از دریافت مشخصات واقعی محصول تکمیل می‌شود.", image: "/skate-shop-new/IMG_1090.jpeg" },
  { id: "sample-07", name: "دک گرافیکی", nameEn: "GRAPHIC DECK", category: "decks", description: "این متن نمونه است و پس از دریافت مشخصات واقعی محصول تکمیل می‌شود.", image: "/skate-shop-new/IMG_1091.jpeg" },
  { id: "sample-08", name: "کوله و لوازم جانبی", nameEn: "SKATE ACCESSORIES", category: "accessories", description: "این متن نمونه است و پس از دریافت مشخصات واقعی محصول تکمیل می‌شود.", image: "/skate-shop-new/IMG_1092.jpeg" },
];

const gallery = [
  { src: "/skate-shop-new/IMG_1093.jpeg", alt: "تصویر نمونه اسکیت" },
  { src: "/skate-shop-new/IMG_1094.jpeg", alt: "تصویر نمونه اسکیت" },
  { src: "/skate-shop-new/IMG_1095.jpeg", alt: "تصویر نمونه اسکیت" },
  { src: "/skate-shop-new/IMG_1096.jpeg", alt: "تصویر نمونه اسکیت" },
  { src: "/skate-shop-new/IMG_1097.jpeg", alt: "تصویر نمونه اسکیت" },
  { src: "/skate-shop-new/IMG_1098.jpeg", alt: "تصویر نمونه اسکیت" },
];

const toPersianDigits = (value: string | number) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

export default function ShowcaseApp() {
  const shouldReduceMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const productDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const activeOverlay = selectedProduct ? productDialogRef.current : menuOpen ? mobileMenuRef.current : null;
    if (!activeOverlay) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const getFocusable = () =>
      Array.from(activeOverlay.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((element) => element.getClientRects().length > 0);

    getFocusable()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSelectedProduct(null);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        activeOverlay.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !activeOverlay.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !activeOverlay.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [menuOpen, selectedProduct]);

  const filteredProducts = useMemo(
    () => filterProducts(products, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth", block: "start" });
    setMenuOpen(false);
  };

  return (
    <main dir="rtl" className="min-h-screen overflow-x-hidden bg-[#0A0A0A] text-white" style={{ fontFamily: "'Vazirmatn', sans-serif" }}>
      {siteConfig.showDemoNotice && (
        <div className="fixed inset-x-0 top-0 z-[80] bg-[#FFD100] px-3 py-2 text-center text-[11px] font-bold text-black shadow-lg">
          نسخه نمایشی سایت — تمام محصولات، تصاویر و متن‌های فعلی نمونه هستند.
        </div>
      )}

      <header className="fixed inset-x-0 top-8 z-50 border-b border-white/[0.05] bg-[#0A0A0A]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-10">
          <button onClick={() => scrollTo("home")} className="flex items-center gap-2.5" aria-label="بازگشت به خانه">
            <span className="flex h-8 w-8 items-center justify-center bg-[#FFD100] text-xs font-black text-black" style={{ fontFamily: "'Anton', sans-serif" }}>SK</span>
            <span className="text-xl tracking-widest" style={{ fontFamily: "'Anton', sans-serif" }}>SKATE SHOP</span>
          </button>

          <nav className="hidden items-center gap-7 lg:flex">
            {[["home", "خانه"], ["products", "محصولات"], ["gallery", "گالری"], ["about", "درباره ما"], ["contact", "تماس"]].map(([id, label]) => (
              <button key={id} onClick={() => scrollTo(id)} className="text-sm text-white/55 motion-safe:transition-colors hover:text-[#FFD100]">{label}</button>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button onClick={() => { setSearchOpen((open) => !open); if (!searchOpen) scrollTo("products"); }} className="p-2.5 text-white/65 motion-safe:transition-colors hover:text-[#FFD100]" aria-label="جستجو" aria-expanded={searchOpen} aria-controls={searchOpen ? "product-search-panel" : undefined}>
              <Search className="h-4 w-4" />
            </button>
            <button onClick={() => setMenuOpen(true)} className="p-2.5 text-white/65 hover:text-white lg:hidden" aria-label="باز کردن منو" aria-expanded={menuOpen} aria-controls={menuOpen ? "mobile-navigation" : undefined}>
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        {searchOpen && (
          <div id="product-search-panel" className="mx-auto max-w-7xl px-5 pb-4 lg:px-10">
            <input
              autoFocus
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="جستجوی محصول..."
              aria-label="جستجوی محصولات"
              className="w-full border border-white/10 bg-[#151515] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#FFD100]"
            />
          </div>
        )}
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div onClick={() => setMenuOpen(false)} ref={mobileMenuRef} id="mobile-navigation" role="dialog" aria-modal="true" aria-label="منوی اصلی" tabIndex={-1} initial={shouldReduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={shouldReduceMotion ? undefined : { opacity: 0 }} className="fixed inset-0 z-[90] flex flex-col bg-[#0A0A0A] p-7 pt-12 lg:hidden">
            <div className="mb-16 flex items-center justify-between">
              <span className="text-xl tracking-widest" style={{ fontFamily: "'Anton', sans-serif" }}>SKATE SHOP</span>
              <button onClick={() => setMenuOpen(false)} className="p-2 text-white/70" aria-label="بستن منو"><X className="h-6 w-6" /></button>
            </div>
            <nav aria-label="منوی موبایل" className="flex flex-1 flex-col gap-8">
              {[["home", "خانه"], ["products", "محصولات"], ["gallery", "گالری"], ["about", "درباره ما"], ["contact", "تماس با ما"]].map(([id, label]) => (
                <button key={id} onClick={() => scrollTo(id)} className="text-right text-3xl font-black text-white/75 hover:text-[#FFD100]">{label}</button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <section id="home" className="relative flex min-h-[88vh] items-end overflow-hidden pb-20 pt-36 lg:min-h-screen lg:pb-28">
        <div className="absolute inset-0 bg-[#111]">
          <img src="/skate-shop-new/IMG_1093.jpeg" alt="" className="h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/45 to-[#0A0A0A]/15" />
          <div className="absolute inset-y-0 right-0 w-1 bg-[#FFD100]" />
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-5 lg:px-10">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-[#FFD100]" />
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FFD100]">SKATEBOARDING / GEAR / CULTURE</span>
            </div>
            <h1 className="mb-7 text-[clamp(3.5rem,10vw,8rem)] leading-[0.88] tracking-tight" style={{ fontFamily: "'Anton', sans-serif" }}>
              SKATE<br /><span className="text-[#FFD100]">YOUR</span><br />WAY
            </h1>
            <p className="mb-9 max-w-xl text-sm leading-8 text-white/65 lg:text-base">
              ویترینی برای معرفی تجهیزات، پوشاک و لوازم اسکیت‌بورد. محصولات را ببینید، دسته‌بندی‌ها را مرور کنید و با دنیای اسکیت بیشتر آشنا شوید.
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => scrollTo("products")} className="bg-[#FFD100] px-7 py-4 text-sm font-bold text-black motion-safe:transition-colors hover:bg-yellow-300">مشاهده محصولات</button>
              <button onClick={() => scrollTo("gallery")} className="border border-white/25 px-7 py-4 text-sm text-white motion-safe:transition-colors hover:border-[#FFD100] hover:text-[#FFD100]">گالری تصاویر</button>
            </div>
            <div className="mt-14 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/10 pt-7 text-xs text-white/45">
              <span className="flex items-center gap-2"><Layers className="h-4 w-4 text-[#FFD100]" /> دسته‌بندی تجهیزات</span>
              <span className="flex items-center gap-2"><Package className="h-4 w-4 text-[#FFD100]" /> معرفی محصولات</span>
              <span className="flex items-center gap-2"><ImageIcon className="h-4 w-4 text-[#FFD100]" /> گالری تصاویر</span>
            </div>
          </div>
        </div>
        <button onClick={() => scrollTo("products")} className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-white/35" aria-label="رفتن به محصولات">
          <span className="text-[10px] tracking-widest">اسکرول کنید</span><ChevronDown className="h-4 w-4 motion-safe:animate-bounce" />
        </button>
      </section>

      <section id="products" className="scroll-mt-24 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-3"><span className="h-px w-6 bg-[#FFD100]" /><span className="text-xs font-bold uppercase tracking-[0.25em] text-[#FFD100]">CATALOG</span></div>
              <h2 className="text-4xl tracking-tight lg:text-6xl" style={{ fontFamily: "'Anton', sans-serif" }}>محصولات</h2>
            </div>
            <p className="max-w-xs text-xs leading-7 text-white/40">برای مشاهده توضیحات هر محصول، تصویر یا عنوان آن را انتخاب کنید.</p>
          </div>

          <div className="mb-8 flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
            {categories.map((category) => (
              <button key={category.id} onClick={() => setActiveCategory(category.id)} className={`shrink-0 px-4 py-3 text-xs font-bold motion-safe:transition-colors ${activeCategory === category.id ? "bg-[#FFD100] text-black" : "border border-white/10 text-white/55 hover:border-white/30 hover:text-white"}`}>
                {category.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {filteredProducts.map((product, index) => (
              <motion.button
                key={product.id}
                type="button"
                onClick={() => setSelectedProduct(product)}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={shouldReduceMotion ? { duration: 0 } : { delay: Math.min(index * 0.035, 0.2), duration: 0.35 }}
                className="group overflow-hidden border border-white/[0.07] bg-[#111] text-right motion-safe:transition-colors hover:border-[#FFD100]/50"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#191919]">
                  <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
                  <span className="absolute right-3 top-3 bg-[#FFD100] px-2 py-1 text-[10px] font-bold text-black">نمونه</span>
                  <span className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center bg-black/65 text-white motion-safe:transition-colors group-hover:bg-[#FFD100] group-hover:text-black"><ArrowUpLeft className="h-4 w-4" /></span>
                </div>
                <div className="p-3.5 lg:p-4">
                  <p className="mb-1 text-[10px] tracking-widest text-white/35">{product.nameEn}</p>
                  <h3 className="text-sm font-bold text-white lg:text-base">{product.name}</h3>
                  <p className="mt-2 text-[11px] text-white/40">{categories.find((item) => item.id === product.category)?.label}</p>
                </div>
              </motion.button>
            ))}
          </div>
          {filteredProducts.length === 0 && <p role="status" aria-live="polite" className="py-16 text-center text-sm text-white/45">محصولی با این مشخصات پیدا نشد.</p>}
        </div>
      </section>

      <section id="gallery" className="scroll-mt-24 bg-[#0E0E0E] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div><div className="mb-3 flex items-center gap-3"><span className="h-px w-6 bg-[#FFD100]" /><span className="text-xs font-bold uppercase tracking-[0.25em] text-[#FFD100]">VISUALS</span></div><h2 className="text-4xl lg:text-6xl" style={{ fontFamily: "'Anton', sans-serif" }}>گالری</h2></div>
            <p className="text-xs text-white/40">تصاویر فعلی صرفاً نمونه نمایشی هستند.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:gap-3">
            {gallery.map((image, index) => (
              <div key={image.src} className={`group relative overflow-hidden bg-[#191919] ${index === 0 ? "col-span-2 row-span-2" : ""} ${index === 0 ? "aspect-[1.35]" : "aspect-[1.1]"}`}>
                <img src={image.src} alt={image.alt} loading="lazy" className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
                <span className="absolute bottom-3 right-3 bg-black/65 px-2 py-1 text-[10px] text-white/75">تصویر نمونه</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-2 lg:gap-20 lg:px-10">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden bg-[#191919]">
            <img src="/skate-shop-new/IMG_1098.jpeg" alt="تصویر نمونه اسکیت" loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute bottom-4 right-4 bg-[#FFD100] px-3 py-2 text-xs font-bold text-black">SKATE CULTURE</span>
          </div>
          <div>
            <div className="mb-5 flex items-center gap-3"><span className="h-px w-6 bg-[#FFD100]" /><span className="text-xs font-bold uppercase tracking-[0.25em] text-[#FFD100]">ABOUT</span></div>
            <h2 className="mb-6 text-4xl lg:text-6xl" style={{ fontFamily: "'Anton', sans-serif" }}>درباره اسکیت شاپ</h2>
            <p className="mb-5 text-sm leading-8 text-white/55 lg:text-base">این بخش برای معرفی فروشگاه، رویکرد انتخاب محصولات و خدمات آن در نظر گرفته شده است. متن نهایی پس از دریافت اطلاعات تأییدشده کسب‌وکار جایگزین می‌شود.</p>
            <p className="mb-8 text-sm leading-8 text-white/55 lg:text-base">هدف این ویترین، ارائه تجربه‌ای ساده برای مرور دسته‌بندی‌ها و آشنایی با محصولات اسکیت‌بورد است.</p>
            <button onClick={() => scrollTo("contact")} className="inline-flex items-center gap-3 bg-[#FFD100] px-7 py-4 text-sm font-bold text-black motion-safe:transition-colors hover:bg-yellow-300">بخش تماس <ArrowLeft className="h-4 w-4" /></button>
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 border-y border-white/[0.06] bg-[#101010] py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-5 text-center lg:px-10">
          <div className="mb-5 flex items-center justify-center gap-3"><span className="h-px w-6 bg-[#FFD100]" /><span className="text-xs font-bold uppercase tracking-[0.25em] text-[#FFD100]">CONTACT</span><span className="h-px w-6 bg-[#FFD100]" /></div>
          <h2 className="mb-5 text-4xl lg:text-6xl" style={{ fontFamily: "'Anton', sans-serif" }}>در ارتباط باشیم</h2>
          <p className="mx-auto mb-7 max-w-2xl text-sm leading-8 text-white/55">اطلاعات تماس و مسیر ارتباطی رسمی هنوز در این نسخه تأیید نشده‌اند. پس از نهایی شدن شماره تماس، شبکه‌های اجتماعی و اطلاعات کسب‌وکار، این بخش تکمیل خواهد شد.</p>
          <div className="inline-flex items-center gap-3 border border-white/10 px-5 py-3 text-xs text-white/45"><MessageCircle className="h-4 w-4 text-[#FFD100]" /> راه‌های ارتباطی در مرحله تکمیل اطلاعات</div>
        </div>
      </section>

      <footer className="bg-[#070707] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 text-center sm:flex-row sm:text-right lg:px-10">
          <div><p className="text-lg tracking-widest" style={{ fontFamily: "'Anton', sans-serif" }}>SKATE SHOP</p><p className="mt-2 text-[11px] text-white/35">ویترین معرفی تجهیزات اسکیت‌بورد</p></div>
          <div className="flex flex-wrap justify-center gap-5 text-xs text-white/40">
            {[["products", "محصولات"], ["gallery", "گالری"], ["about", "درباره ما"], ["contact", "تماس"]].map(([id, label]) => <button key={id} onClick={() => scrollTo(id)} className="hover:text-[#FFD100]">{label}</button>)}
          </div>
          <p className="text-[10px] text-white/25">© {toPersianDigits(new Date().getFullYear())} SKATE SHOP</p>
        </div>
      </footer>

      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.button aria-label="بستن جزئیات محصول" onClick={() => setSelectedProduct(null)} initial={shouldReduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={shouldReduceMotion ? undefined : { opacity: 0 }} className="fixed inset-0 z-[100] cursor-default bg-black/85 backdrop-blur-sm" />
            <motion.div ref={productDialogRef} role="dialog" aria-modal="true" aria-label={selectedProduct.name} tabIndex={-1} initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={shouldReduceMotion ? undefined : { opacity: 0, y: 20, scale: 0.98 }} className="fixed inset-3 z-[110] mx-auto flex max-w-4xl flex-col overflow-y-auto border border-white/10 bg-[#111] sm:inset-8 lg:inset-y-12 lg:flex-row">
              <div className="relative min-h-64 bg-[#191919] lg:w-1/2"><img src={selectedProduct.image} alt={selectedProduct.name} className="h-full w-full object-cover" /><span className="absolute right-4 top-4 bg-[#FFD100] px-3 py-1.5 text-xs font-bold text-black">نمونه</span></div>
              <div className="flex flex-1 flex-col p-6 lg:p-10">
                <div className="mb-8 flex items-start justify-between gap-4"><div><p className="mb-2 text-[10px] tracking-widest text-white/35">{selectedProduct.nameEn}</p><h2 className="text-3xl font-black">{selectedProduct.name}</h2></div><button onClick={() => setSelectedProduct(null)} className="p-2 text-white/50 hover:text-white" aria-label="بستن"><X className="h-5 w-5" /></button></div>
                <p className="mb-6 text-sm leading-8 text-white/60">{selectedProduct.description}</p>
                <p className="mb-8 text-xs text-white/35">مشخصات، قیمت و وضعیت موجودی پس از تأیید اطلاعات واقعی محصول درج می‌شوند.</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5"><span className="text-xs text-white/35">{categories.find((item) => item.id === selectedProduct.category)?.label}</span><button onClick={() => { setSelectedProduct(null); scrollTo("contact"); }} className="inline-flex items-center gap-2 bg-[#FFD100] px-5 py-3 text-xs font-bold text-black hover:bg-yellow-300">اطلاعات تماس <ArrowLeft className="h-4 w-4" /></button></div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}

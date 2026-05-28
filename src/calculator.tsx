"use client";

import { useState, useMemo } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { track } from "@/lib/analytics";
import { NextStep } from "@/app/[locale]/_components/NextStep";
import { LeadCapture } from "@/app/[locale]/_components/LeadCapture";

// ── Tariff data (May 2026, simplified category-level) ──────────────────

interface Category {
  zh: string;
  en: string;
  rateUS: number;
  rateCN: number;
  icon: string;
  note?: { zh: string; en: string };
}

const CATEGORIES: Category[] = [
  { zh: "电子产品（手机/电脑/相机）", en: "Electronics (phone/laptop/camera)", rateUS: 10, rateCN: 10, icon: "📱" },
  { zh: "服装鞋帽", en: "Clothing & Shoes", rateUS: 10, rateCN: 10, icon: "👕" },
  { zh: "化妆品/护肤品", en: "Cosmetics & Skincare", rateUS: 10, rateCN: 10, icon: "💄" },
  { zh: "食品（包装食品/零食）", en: "Packaged Food & Snacks", rateUS: 10, rateCN: 10, icon: "🍜" },
  { zh: "玩具/游戏", en: "Toys & Games", rateUS: 10, rateCN: 10, icon: "🎮" },
  { zh: "家具（普通）", en: "Furniture (general)", rateUS: 10, rateCN: 10, icon: "🪑" },
  { zh: "厨房橱柜/浴室柜", en: "Kitchen Cabinets & Vanities", rateUS: 50, rateCN: 10, icon: "🗄️", note: { zh: "Section 232，含钢铝成分，2026年1月起50%", en: "Section 232, steel/aluminum content, 50% since Jan 2026" } },
  { zh: "软体家具（沙发/床垫）", en: "Upholstered Furniture (sofa/bed)", rateUS: 30, rateCN: 10, icon: "🛋️", note: { zh: "Section 232，含金属框架，2026年1月起30%", en: "Section 232, metal frame content, 30% since Jan 2026" } },
  { zh: "汽车整车", en: "Cars & Vehicles", rateUS: 25, rateCN: 15, icon: "🚗", note: { zh: "美国 Section 232 征25%（UK协议10%，日韩欧盟15%）；中国最惠国税率15%", en: "US Section 232: 25% (UK 10%, Japan/Korea/EU 15%); China MFN: 15%" } },
  { zh: "汽车零部件", en: "Auto Parts", rateUS: 25, rateCN: 10, icon: "🔧", note: { zh: "USMCA 合规零部件豁免", en: "USMCA-compliant parts exempt" } },
  { zh: "钢/铝制品（厨具/五金）", en: "Steel/Aluminum Products", rateUS: 50, rateCN: 10, icon: "🔩", note: { zh: "2026年4月起按金属含量分层：全金属50%、主要金属25%、含金属15%、≤15%豁免", en: "April 2026 tiering: fully metal 50%, substantially 25%, metal-intensive 15%, ≤15% exempt" } },
  { zh: "家电（冰箱/洗衣机）", en: "Home Appliances", rateUS: 50, rateCN: 10, icon: "🏠", note: { zh: "Section 232 含钢铝成分叠加", en: "Section 232 steel/aluminum content stacking" } },
  { zh: "半导体/芯片（通用）", en: "Semiconductors (general)", rateUS: 10, rateCN: 10, icon: "💾", note: { zh: "先进制程芯片可能 25%+", en: "Advanced-process chips may be 25%+" } },
  { zh: "药品（品牌药）", en: "Brand-name Drugs", rateUS: 100, rateCN: 10, icon: "💊", note: { zh: "在美建厂企业可申请豁免，实际影响有限", en: "Companies with US plants may be exempt; limited practical impact" } },
  { zh: "木材/木制品", en: "Wood & Wood Products", rateUS: 10, rateCN: 10, icon: "🪵" },
  { zh: "铜/铜制品", en: "Copper Products", rateUS: 50, rateCN: 10, icon: "🔶", note: { zh: "2025年8月起 Section 232 征50%", en: "Section 232 50% since Aug 2025" } },
  { zh: "图书/印刷品", en: "Books & Printed Matter", rateUS: 10, rateCN: 10, icon: "📚" },
  { zh: "太阳能板", en: "Solar Panels", rateUS: 50, rateCN: 10, icon: "☀️", note: { zh: "中国产面板叠加反倾销/反补贴税后实际可达41%-300%+", en: "Chinese panels face additional AD/CVD duties; effective rate 41%-300%+" } },
];

// ── helpers ────────────────────────────────────────────────────────────

function fmt(v: number, zh: boolean) {
  if (v >= 10000) return zh ? `¥${(v / 10000).toFixed(2)}万` : `$${(v / 10000).toFixed(2)}万`;
  return zh ? `¥${v.toFixed(2)}` : `$${v.toFixed(2)}`;
}

// ── component ──────────────────────────────────────────────────────────

export default function TariffCalculator() {
  const locale = useLocale();
  const zh = locale === "zh";

  const [categoryIdx, setCategoryIdx] = useState(0);
  const [price, setPrice] = useState(1000);
  const [currency, setCurrency] = useState<"USD" | "CNY">("USD");
  const [direction, setDirection] = useState<"usToCn" | "cnToUs">("usToCn");
  const [showReport, setShowReport] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);

  const cat = CATEGORIES[categoryIdx];
  const rate = direction === "usToCn" ? cat.rateUS : cat.rateCN;
  const tariff = price * (rate / 100);
  const totalCost = price + tariff;

  // All categories sorted by rate for report
  const sorted = useMemo(
    () =>
      [...CATEGORIES].sort((a, b) =>
        direction === "usToCn" ? b.rateUS - a.rateUS : b.rateCN - a.rateCN
      ),
    [direction]
  );
  const maxRate = Math.max(...sorted.map((c) => (direction === "usToCn" ? c.rateUS : c.rateCN)));

  return (
    <div className="min-h-screen bg-bg text-text">
      {/* nav */}
      <nav className="border-b border-border/80 px-6 py-3.5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-sm text-muted hover:text-text transition">
            &larr; muzi.studio
          </Link>
          <span className="text-[10px] font-mono text-muted tracking-wider">
            TARIFF · MAY 2026
          </span>
        </div>
      </nav>

      {/* hero */}
      <header className="max-w-4xl mx-auto px-6 pt-16 pb-6">
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
          {zh ? "中美关税计算器" : "China-US Tariff Calculator"}
        </h1>
        <p className="mt-4 text-muted max-w-xl leading-relaxed">
          {zh
            ? "输入商品价格，秒算关税成本。覆盖电子产品、服装、化妆品、汽车等 18 个品类。数据更新至 2026 年 5 月。"
            : "Enter a product price, instantly see tariff costs across 18 categories. Updated May 2026."}
        </p>
      </header>

      <main className="max-w-4xl mx-auto px-6 pb-24">
        {/* direction toggle */}
        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setDirection("usToCn")}
            className={`px-4 py-2 rounded-lg text-sm transition cursor-pointer ${
              direction === "usToCn"
                ? "bg-red-400/15 text-red-400 border border-red-400/30 font-medium"
                : "bg-surface-2 border border-border-strong text-muted"
            }`}
          >
            {zh ? "美国 → 中国" : "US → China"}
          </button>
          <button
            onClick={() => setDirection("cnToUs")}
            className={`px-4 py-2 rounded-lg text-sm transition cursor-pointer ${
              direction === "cnToUs"
                ? "bg-accent/15 text-accent border border-accent/30 font-medium"
                : "bg-surface-2 border border-border-strong text-muted"
            }`}
          >
            {zh ? "中国 → 美国" : "China → US"}
          </button>
        </div>

        {/* category grid */}
        <div className="mb-8">
          <label className="text-xs text-muted mb-3 block">
            {zh ? "选择商品品类" : "Product Category"}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((c, i) => {
              const r = direction === "usToCn" ? c.rateUS : c.rateCN;
              const active = i === categoryIdx;
              return (
                <button
                  key={i}
                  onClick={() => setCategoryIdx(i)}
                  className={`px-3 py-2.5 rounded-lg text-left transition cursor-pointer border ${
                    active
                      ? "bg-accent/10 border-accent/30"
                      : "bg-surface border-border hover:border-border-strong"
                  }`}
                >
                  <span className="text-base">{c.icon}</span>
                  <div className={`text-xs mt-1 ${active ? "text-text font-medium" : "text-muted"}`}>
                    {zh ? c.zh.split("（")[0] : c.en.split("(")[0]}
                  </div>
                  <div className="text-[10px] text-accent font-mono mt-0.5">{r}%</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* price input */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div>
            <label className="text-xs text-muted mb-2 block">
              {zh ? "商品价格" : "Product Price"}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm">
                {currency === "USD" ? "$" : "¥"}
              </span>
              <input
                type="text"
                value={price.toLocaleString()}
                onChange={(e) => {
                  const n = parseFloat(e.target.value.replace(/[^0-9.]/g, ""));
                  if (!isNaN(n) && n > 0) setPrice(n);
                }}
                className="w-full pl-8 pr-16 py-3 rounded-lg bg-surface-2 border border-border-strong text-text font-mono text-sm focus:outline-none focus:border-accent/60 transition"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <button
                  onClick={() => setCurrency("USD")}
                  className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${
                    currency === "USD" ? "bg-accent/15 text-accent" : "text-muted"
                  }`}
                >
                  USD
                </button>
                <button
                  onClick={() => setCurrency("CNY")}
                  className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${
                    currency === "CNY" ? "bg-accent/15 text-accent" : "text-muted"
                  }`}
                >
                  CNY
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* result card */}
        <div className="rounded-2xl overflow-hidden border border-accent/20" style={{
          background: "linear-gradient(135deg, rgba(251,191,36,0.05) 0%, rgba(10,10,11,1) 100%)"
        }}>
          <div className="p-6 md:p-8">
            <div className="text-xs text-muted mb-1">
              {zh ? cat.zh : cat.en}
              {cat.note && (
                <span className="ml-2 text-accent/70">({zh ? cat.note.zh : cat.note.en})</span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div>
                <div className="text-[10px] text-muted">
                  {zh ? "商品价格" : "Price"}
                </div>
                <div className="text-xl font-semibold text-text font-mono mt-1">
                  {currency === "USD" ? "$" : "¥"}{price.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-muted">
                  {zh ? "关税" : "Tariff"} ({rate}%)
                </div>
                <div className="text-xl font-semibold text-red-400 font-mono mt-1">
                  +{currency === "USD" ? "$" : "¥"}{tariff.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-muted">
                  {zh ? "总成本" : "Total Cost"}
                </div>
                <div className="text-xl font-semibold text-accent font-mono mt-1">
                  {currency === "USD" ? "$" : "¥"}{totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {/* bar */}
            <div className="mt-6 flex items-center gap-3">
              <div className="flex-1 h-3 bg-border rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-text/30 rounded-l-full"
                  style={{ width: `${100 - rate}%` }}
                />
                <div
                  className="h-full bg-red-400/70 rounded-r-full"
                  style={{ width: `${rate}%` }}
                />
              </div>
              <span className="text-xs text-muted shrink-0">
                {zh ? `关税占比 ${rate}%` : `Tariff: ${rate}%`}
              </span>
            </div>
          </div>
        </div>

        {/* generate report card button */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={() => {
              setShowReport(true);
              setReportGenerated(true);
              track("tariff_report_generated", { direction, category: cat.en });
            }}
            className="px-6 py-2.5 rounded-lg bg-accent/15 text-accent border border-accent/30 text-sm font-medium hover:bg-accent/20 transition cursor-pointer"
          >
            {zh ? "生成分享报告卡" : "Generate Share Card"}
          </button>
        </div>

        {/* shareable report card */}
        {showReport && (
          <div className="mt-6">
            <div
              id="tariff-report-card"
              className="rounded-2xl p-6 md:p-8 border border-accent/20"
              style={{
                background: "linear-gradient(145deg, rgba(251,191,36,0.08) 0%, rgba(10,10,11,1) 50%, rgba(248,113,113,0.06) 100%)"
              }}
            >
              {/* header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-lg font-semibold">
                    {zh ? "中美关税一览" : "China-US Tariff Overview"}
                  </div>
                  <div className="text-[10px] text-muted font-mono mt-0.5">
                    {direction === "usToCn"
                      ? (zh ? "美国 → 中国方向" : "US → China")
                      : (zh ? "中国 → 美国方向" : "China → US")}
                    {" · "}2026.05
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-red-400 font-mono">
                    {zh ? cat.zh.split("（")[0] : cat.en.split("(")[0]}
                  </div>
                  <div className="text-[10px] text-muted">
                    {zh ? `${cat.zh} · ${rate}%` : `${cat.en} · ${rate}%`}
                  </div>
                </div>
              </div>

              {/* cost highlight */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-surface border border-border mb-4">
                <div>
                  <div className="text-[10px] text-muted">{zh ? "商品价格" : "Price"}</div>
                  <div className="text-base font-semibold text-text font-mono">{currency === "USD" ? "$" : "¥"}{price.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted">{zh ? "关税" : "Tariff"}</div>
                  <div className="text-base font-semibold text-red-400 font-mono">+{currency === "USD" ? "$" : "¥"}{tariff.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted">{zh ? "总成本" : "Total"}</div>
                  <div className="text-base font-semibold text-accent font-mono">{currency === "USD" ? "$" : "¥"}{totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                </div>
              </div>

              {/* top 8 categories */}
              <div className="space-y-1.5">
                {sorted.slice(0, 8).map((c, i) => {
                  const r = direction === "usToCn" ? c.rateUS : c.rateCN;
                  const bar = maxRate > 0 ? (r / maxRate) * 100 : 0;
                  const isCurrentCat = CATEGORIES.indexOf(c) === categoryIdx;
                  return (
                    <div key={i} className={`flex items-center gap-2 ${isCurrentCat ? "opacity-100" : "opacity-60"}`}>
                      <span className="text-xs w-4 text-center">{c.icon}</span>
                      <span className={`text-[10px] w-20 truncate ${isCurrentCat ? "text-accent font-medium" : "text-muted"}`}>
                        {zh ? c.zh.split("（")[0] : c.en.split("(")[0]}
                      </span>
                      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(bar, 3)}%`,
                            backgroundColor: r >= 50 ? "#f87171" : r >= 25 ? "#fbbf24" : "#4ade80",
                          }}
                        />
                      </div>
                      <span className={`text-[10px] font-mono w-8 text-right ${r >= 50 ? "text-red-400" : r >= 25 ? "text-accent" : "text-green-400"}`}>
                        {r}%
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* footer */}
              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                <span className="text-[10px] text-muted">
                  {zh ? "数据来源：Wikipedia / Yale / 中国海关 · 仅供参考" : "Sources: Wikipedia / Yale / China Customs · Reference only"}
                </span>
                <span className="text-[10px] text-accent font-medium">muzi.studio</span>
              </div>
            </div>

            <p className="mt-2 text-center text-[10px] text-muted">
              {zh ? "截图分享到朋友圈 / 微信群" : "Screenshot to share on social media"}
            </p>
          </div>
        )}

        {/* de minimis alert */}
        <div className="mt-6 p-4 rounded-xl bg-surface border border-border">
          <div className="text-xs text-muted leading-relaxed">
            {zh ? (
              <>
                <span className="text-red-400 font-medium">⚠ 小额免税已取消。</span>
                自 2025 年 8 月 29 日起，美国取消了 $800 免税门槛（de minimis）。所有包裹均需缴纳关税，个人海淘也不例外。
              </>
            ) : (
              <>
                <span className="text-red-400 font-medium">⚠ De minimis exemption removed.</span>
                Since Aug 29, 2025, the US $800 duty-free threshold is gone. All packages are subject to tariff, including personal purchases.
              </>
            )}
          </div>
        </div>

        {/* all categories comparison */}
        <div className="mt-10">
          <h2 className="text-lg font-semibold mb-4">
            {zh ? "全品类关税一览" : "Tariff Rates by Category"}
          </h2>
          <div className="space-y-2">
            {sorted.map((c, i) => {
              const r = direction === "usToCn" ? c.rateUS : c.rateCN;
              const bar = maxRate > 0 ? (r / maxRate) * 100 : 0;
              const active = CATEGORIES.indexOf(c) === categoryIdx;
              return (
                <button
                  key={i}
                  onClick={() => {
                    setCategoryIdx(CATEGORIES.indexOf(c));
                    track("tariff_category_selected", { category: c.en });
                  }}
                  className={`w-full text-left rounded-xl p-3 transition cursor-pointer ${
                    active
                      ? "bg-accent/10 border border-accent/20"
                      : "bg-surface border border-border hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{c.icon}</span>
                      <span className={`text-xs ${active ? "text-text font-medium" : "text-muted"}`}>
                        {zh ? c.zh.split("（")[0] : c.en.split("(")[0]}
                      </span>
                    </div>
                    <span className={`text-sm font-mono font-semibold ${r >= 50 ? "text-red-400" : r >= 25 ? "text-accent" : "text-green-400"}`}>
                      {r}%
                    </span>
                  </div>
                  <div className="h-1 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(bar, 3)}%`,
                        backgroundColor: r >= 50 ? "#f87171" : r >= 25 ? "#fbbf24" : "#4ade80",
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <NextStep
          kind="service"
          eyebrow={zh ? "算完关税了？" : "Tariff calculated?"}
          title={zh ? "需要跨境电商工具？" : "Need cross-border e-commerce tools?"}
          description={zh
            ? "关税计算只是第一步。我帮跨境卖家做选品工具、价格监控、自动报关。$800 起。"
            : "Tariff calc is just step one. I build product sourcing tools, price monitors, auto-declaration for cross-border sellers. From $800."
          }
          ctaText={zh ? "聊聊你的项目" : "Talk about your project"}
          ctaUrl="/?utm_source=muzi.studio&utm_medium=tool_funnel&utm_campaign=tariff_calculator#booking"
        />

        <LeadCapture
          source="tariff-calculator"
          title={zh ? "关注关税政策变化？" : "Track tariff policy changes?"}
          subtitle="We'll notify you when rates change."
          ctaText={zh ? "关税变动时通知我" : "Notify me on tariff changes"}
          accent="#C97B5E"
        />

        {/* disclaimer */}
        <div className="mt-8 p-4 rounded-xl bg-surface border border-border">
          <p className="text-[10px] text-muted/60 leading-relaxed">
            {zh
              ? "以上为简化品类税率，仅供参考。实际关税按 HS 编码精确计算，同类产品不同编码税率可能差异很大。Section 122 的 10% 基础税率已被 CIT 裁定违法（上诉中），2026 年 7 月 24 日到期。数据来源：Wikipedia、Yale University、中国海关总署。"
              : "Simplified category rates for reference only. Actual tariffs are calculated by HS code and may vary significantly. Section 122's 10% base rate was ruled unlawful by CIT (under appeal), expires July 24, 2026. Sources: Wikipedia, Yale University, China Customs."}
          </p>
        </div>

        {/* footer */}
        <div className="mt-16 text-center text-xs text-muted space-y-1">
          <p>
            Built by <a href="https://muzi.studio" className="text-accent hover:underline">muzi.studio</a>
          </p>
        </div>
      </main>
    </div>
  );
}

# China-US Tariff Calculator

> Enter a product price, instantly see the China–US import tariff cost across 17 categories — electronics, fashion, cosmetics, cars and more. Free, no login.

**🔗 Live demo:** [muzi.studio/tools/tariff-calculator](https://muzi.studio/tools/tariff-calculator)

---

## Why this exists

China-US trade tariffs change often and are buried in HS-code tables nobody wants to read. Cross-border sellers and haul shoppers just want one number: "if this costs $X, what's the tariff?"

This is a pure-frontend calculator — pick a category, enter price, get the tariff cost. No backend, no API key, runs entirely in the browser.

## Features

- 🧮 **17 product categories** with category-specific tariff rates
- ⚡ **Instant calculation** — pure client-side, no network call
- 🌐 **Bilingual** — English + Chinese
- 📱 Mobile-friendly

## Categories covered

Electronics · Apparel & Fashion · Cosmetics · Automobiles · Furniture · Toys · Food & Beverage · Footwear · Jewelry · Sporting goods · and more (17 total)

## How to use this code

Pure frontend — easiest of the muzi.studio tools to reuse. Two files:

- [`src/page.tsx`](src/page.tsx) — Next.js page (SEO + JSON-LD)
- [`src/calculator.tsx`](src/calculator.tsx) — the calculator (`"use client"`)

To use in your own Next.js project:

1. Copy both files to `app/[locale]/tools/tariff-calculator/`
2. Replace muzi.studio-internal imports (`@/lib/json-ld`, `@/lib/analytics`, `@/i18n/navigation`, `next-intl`, `<NextStep>`, `<LeadCapture>`) with your own or remove
3. Update the tariff rate constants in `calculator.tsx` — **rates change with trade policy, verify against official US HTS / China customs before relying on output**

## ⚠️ Disclaimer

Tariff rates are simplified estimates for quick reference. Actual import duties depend on exact HS codes, trade agreements, and current policy. **Not legal/customs advice** — verify with official sources before making business decisions.

## License

MIT — see [LICENSE](LICENSE).

## About

Built by [Muzi](https://muzi.studio). Other open-source tools:

- [Claude Code Cost Estimator](https://github.com/Muzili919/claude-code-cost-estimator)
- [AI API Calculator](https://github.com/Muzili919/ai-api-calculator)
- [Chinese AI Model Pricing](https://github.com/Muzili919/ai-model-compare)

[muzi.studio](https://muzi.studio) · [X @MUZILI28919](https://x.com/MUZILI28919) · [GitHub @Muzili919](https://github.com/Muzili919)

import type { Metadata } from "next";
import TariffCalculator from "./calculator";
import { JsonLd } from "@/lib/json-ld";
import { toolSchema } from "@/lib/schema";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    title: isZh
      ? "中美关税计算器 2026 | muzi.studio"
      : "China-US Tariff Calculator 2026 | muzi.studio",
    description: isZh
      ? "输入商品价格，秒算中美关税成本。覆盖电子产品、服装、化妆品、汽车等 17 个品类。免费、免登录。"
      : "Enter a price, instantly see China-US tariff cost across 17 categories. Covers electronics, fashion, cosmetics, cars and more. Free, no login.",
    openGraph: {
      title: isZh
        ? "中美关税计算器 2026"
        : "China-US Tariff Calculator 2026",
      description: isZh
        ? "输入商品价格，秒算关税成本。覆盖 17 个品类。"
        : "Instant tariff cost calculation across 17 product categories.",
      type: "website",
      images: [
        `https://muzi.studio/api/og?title=${encodeURIComponent(isZh ? "中美关税计算器" : "China-US Tariff Calculator")}&desc=${encodeURIComponent(isZh ? "输入商品价格，秒算关税成本" : "Instant tariff cost calculation")}&accent=%23C97B5E`,
      ],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isZh = locale === "zh";
  return (
    <>
      <JsonLd
        data={toolSchema({
          slug: "tariff-calculator",
          name: isZh ? "中美关税计算器" : "China-US Tariff Calculator",
          description: isZh
            ? "输入商品价格，秒算中美关税成本，覆盖17个品类"
            : "Instant tariff cost calculation across 17 product categories",
          locale,
        })}
      />
      <TariffCalculator />
    </>
  );
}

import type { GetStaticPaths, GetStaticProps } from "next";
import { CalculatorView } from "@/components/calculators/CalculatorView";
import { CALC_INFO } from "@/lib/calculators/catalog";
import { withLocales } from "@/i18n/paths";

export default function CalculatorPage({ id }: { id: string }) {
  return <CalculatorView key={id} id={id} />;
}

export const getStaticPaths: GetStaticPaths = async ({ locales }) => ({
  paths: withLocales(CALC_INFO.map((c) => ({ params: { id: c.id } })), locales),
  fallback: false,
});

export const getStaticProps: GetStaticProps<{ id: string }> = async ({ params }) => ({ props: { id: String(params?.id) } });

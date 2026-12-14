import type { GetStaticPaths, GetStaticProps } from "next";
import { CalculatorView } from "@/components/calculators/CalculatorView";
import { CALC_INFO } from "@/lib/calculators/catalog";

export default function CalculatorPage({ id }: { id: string }) {
  return <CalculatorView key={id} id={id} />;
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: CALC_INFO.map((c) => ({ params: { id: c.id } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<{ id: string }> = async ({ params }) => ({ props: { id: String(params?.id) } });

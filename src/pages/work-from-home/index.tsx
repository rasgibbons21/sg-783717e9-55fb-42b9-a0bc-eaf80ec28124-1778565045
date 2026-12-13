import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { WorkFromHomeBlocks } from "@/components/home/WorkFromHomeBlocks";

export default function WorkFromHomePage() {
  return (
    <>
      <SEO
        title="Work-from-home tutorials - She Blooms Wealth"
        description="Free step-by-step tutorials for earning from home: freelance writing, virtual assistant work, printables, tutoring and more."
      />
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-6">
          <div className="rounded-3xl bg-secondary p-6">
            <p className="text-sm font-semibold text-muted-foreground">Earn from home</p>
            <h1 className="mt-1 text-3xl font-semibold leading-tight text-foreground">Work-from-home tutorials</h1>
            <p className="mt-2 text-base text-muted-foreground">
              Pick one way to earn, follow the steps and build savings you can later learn to invest.
            </p>
          </div>
          <div className="mt-6">
            <WorkFromHomeBlocks />
          </div>
        </div>
      </Layout>
    </>
  );
}

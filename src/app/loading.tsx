import { YellowJacketLoader } from "@/components/YellowJacketLoader";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] flex items-center justify-center">
      <YellowJacketLoader label="Loading Hex..." />
    </div>
  );
}

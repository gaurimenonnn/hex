import { YellowJacketLoader } from "@/components/YellowJacketLoader";

export default function AppLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] flex items-center justify-center">
      <YellowJacketLoader label="Opening workspace..." />
    </div>
  );
}

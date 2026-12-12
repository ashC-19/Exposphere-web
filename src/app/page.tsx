import { BackendStatus } from "@/components/BackendStatus";

// Phase 1 foundation page; replaced by the homepage in Phase 2.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-3xl font-semibold">ExpoSphere</h1>
      <p>Public website</p>
      <BackendStatus />
    </main>
  );
}

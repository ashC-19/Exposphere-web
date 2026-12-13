import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { privacy } from "@/content/legal";

// Draft (Batch 16): 404 in production and never indexed until the client and legal adviser approve it.
export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ExpoSphere Events Private Limited collects, uses and protects personal data.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <LegalPage doc={privacy} />;
}

import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { terms } from "@/content/legal";

// Draft (Batch 16): 404 in production and never indexed until the client and legal adviser approve it.
export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using the ExpoSphere Events Private Limited website.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <LegalPage doc={terms} />;
}

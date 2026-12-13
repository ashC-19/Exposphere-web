import type { Metadata } from "next";
import { AboutContent } from "@/components/about/AboutContent";
import { about } from "@/content/about";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "About ExpoSphere Events Private Limited, a Mumbai-based events, exhibitions, entertainment and brand activation company.",
};

export default function AboutPage() {
  return <AboutContent content={about} />;
}

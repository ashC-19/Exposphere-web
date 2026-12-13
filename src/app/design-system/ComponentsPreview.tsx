"use client";

import { useState } from "react";
import { Breadcrumbs, Card, ErrorSummary, Heading, RadioGroup, Select, TextField } from "@/components/ui";

// Phase 2 components on the dev-only preview page (2.8). Sample data only.
export function ComponentsPreview() {
  const [type, setType] = useState("event");
  return (
    <>
      <Heading level={2} id="cards">
        Cards and navigation
      </Heading>
      <Breadcrumbs className="mt-6" items={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Current page" }]} />
      <div className="mt-6 grid max-w-3xl gap-card sm:grid-cols-2">
        <Card
          title="Sample card"
          description="Image-led card; linked cards are one Tab stop."
          image={{ src: "/images/placeholder/services/corporate-events.jpg", alt: "Audience seated at a conference session", placeholder: true }}
          href="/services"
          linkLabel="Explore Service"
        />
        <Card
          title="Card without link"
          description="Same card when its destination does not exist yet."
          image={{ src: "/images/placeholder/services/sports-events.jpg", alt: "Runners taking part in a city marathon", placeholder: true }}
        />
      </div>

      <Heading level={2} id="controls" className="mt-16">
        Form controls
      </Heading>
      <div className="mt-6 grid max-w-xl gap-6">
        <ErrorSummary errors={[{ id: "ds-name", message: "Enter your full name" }]} />
        <RadioGroup
          legend="Enquiry type"
          name="ds-type"
          value={type}
          onChange={setType}
          options={[
            { value: "event", label: "Event enquiry" },
            { value: "general", label: "General enquiry" },
          ]}
        />
        <Select label="Service" placeholder="Select a service" options={[{ value: "a", label: "Sample service" }]} defaultValue="" />
        <TextField label="Event date" type="date" hint="Optional" />
      </div>
    </>
  );
}

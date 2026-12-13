"use client";

import React from "react";
import { toast } from "sonner";
import { TemplateStudio } from "@/assets/templates";

export default function TemplatesShowcasePage() {
  return (
    <TemplateStudio
      initialCategory="wedding"
      onPublishTemplate={({ template, data }) => {
        toast.success(
          `Selected "${template.name}" (₹${template.priceInr.toLocaleString(
            "en-IN"
          )}) for "${data.headline}"`
        );
      }}
    />
  );
}

"use client";

import React, { Component, Suspense, type ComponentType, type ReactNode } from "react";
import type { TemplateProps } from "../core/types";
import { TEMPLATE_LOADERS } from "../registry/loaders";
import { TemplateFontLoader } from "./TemplateFontLoader";
import "../styles/templates.css";

const LAZY_TEMPLATES: Record<
  string,
  React.LazyExoticComponent<ComponentType<TemplateProps>>
> = Object.fromEntries(
  Object.entries(TEMPLATE_LOADERS).map(([id, loader]) => [id, React.lazy(loader)])
);

class TemplateErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[420px] items-center justify-center p-8 text-center text-sm text-text-secondary">
          Unable to render this template right now. Please select another design.
        </div>
      );
    }
    return this.props.children;
  }
}

function TemplateLoadingSkeleton() {
  return (
    <div className="flex min-h-[540px] flex-col items-center justify-center gap-3 bg-[#FAF8F5] p-8 text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#D4A853] border-t-transparent" />
      <p className="text-xs font-medium tracking-widest text-[#6B6567] uppercase">
        Loading Invitation Suite...
      </p>
    </div>
  );
}

export interface DynamicTemplateRendererProps extends TemplateProps {
  templateId: string;
}

/**
 * Code-split template renderer: dynamically loads only the active template module
 * on demand so unused templates add zero runtime bundle cost.
 */
export function DynamicTemplateRenderer({
  templateId,
  ...props
}: DynamicTemplateRendererProps) {
  const LazyTemplate =
    LAZY_TEMPLATES[templateId] ?? LAZY_TEMPLATES["wedding-emerald-jharokha"];

  return (
    <TemplateErrorBoundary key={templateId}>
      <TemplateFontLoader />
      <Suspense fallback={<TemplateLoadingSkeleton />}>
        {React.createElement(LazyTemplate, props)}
      </Suspense>
    </TemplateErrorBoundary>
  );
}

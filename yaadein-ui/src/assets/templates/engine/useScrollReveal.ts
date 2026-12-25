"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";

export interface ScrollRevealOptions {
  /** CSS selector for main sections to reveal (default: ".gsap-reveal-section") */
  sectionSelector?: string;
  /** CSS selector for staggered child items (default: ".gsap-stagger-item") */
  staggerSelector?: string;
  /** Initial Y-translation offset for sections in px (default: 32) */
  sectionY?: number;
  /** Initial Y-translation offset for stagger items in px (default: 18) */
  staggerY?: number;
  /** Fade-in duration for sections in seconds (default: 0.85) */
  sectionDuration?: number;
  /** Fade-in duration for stagger items in seconds (default: 0.65) */
  staggerDuration?: number;
  /** IntersectionObserver visibility threshold (default: 0.05) */
  threshold?: number;
  /** IntersectionObserver rootMargin (default: "0px 0px -20px 0px") */
  rootMargin?: string;
  /** Extra dependencies that should trigger re-observing when changed */
  deps?: React.DependencyList;
}

/**
 * Shared hook for smooth scroll reveal animations across templates.
 * Uses IntersectionObserver + GSAP to reliably trigger fade/slide-up
 * animations even when templates are wrapped in RevealOverlay / scale containers.
 *
 * @example
 * // Option 1: Let the hook create and return the container ref
 * const containerRef = useScrollReveal<HTMLElement>();
 * return <main ref={containerRef}>...</main>
 *
 * @example
 * // Option 2: Pass an existing ref
 * const containerRef = useRef<HTMLElement | null>(null);
 * useScrollReveal(containerRef);
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>(
  externalRef?: RefObject<T | null>,
  options: ScrollRevealOptions = {}
): RefObject<T | null> {
  const internalRef = useRef<T | null>(null);
  const containerRef = externalRef || internalRef;

  const {
    sectionSelector = ".gsap-reveal-section",
    staggerSelector = ".gsap-stagger-item",
    sectionY = 32,
    staggerY = 18,
    sectionDuration = 0.85,
    staggerDuration = 0.65,
    threshold = 0.05,
    rootMargin = "0px 0px -20px 0px",
    deps = [],
  } = options;

  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;

    const root = containerRef.current;
    const sections = root.querySelectorAll<HTMLElement>(sectionSelector);
    const staggerItems = root.querySelectorAll<HTMLElement>(staggerSelector);

    sections.forEach((sec) => {
      gsap.set(sec, { opacity: 0, y: sectionY });
    });

    staggerItems.forEach((item) => {
      gsap.set(item, { opacity: 0, y: staggerY });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            const isStagger = staggerSelector
              ? target.matches(staggerSelector)
              : target.classList.contains("gsap-stagger-item");

            gsap.to(target, {
              opacity: 1,
              y: 0,
              duration: isStagger ? staggerDuration : sectionDuration,
              ease: "power2.out",
            });
            observer.unobserve(target);
          }
        });
      },
      {
        threshold,
        rootMargin,
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    staggerItems.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, sectionSelector, staggerSelector, sectionY, staggerY, sectionDuration, staggerDuration, threshold, rootMargin, ...deps]);

  return containerRef;
}

export default useScrollReveal;

"use client";

import { useEffect, useRef, useState, type ElementType, type HTMLAttributes, type ReactNode } from "react";

type Tag = keyof HTMLElementTagNameMap;

interface AoRolarProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  className?: string;
  atraso?: number;
  as?: Tag;
}

/** Revela o bloco com transição suave quando entra na área visível durante o scroll. */
export function AoRolar({
  children,
  className = "",
  atraso = 0,
  as = "div",
  style,
  ...rest
}: AoRolarProps) {
  const [visivel, setVisivel] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) {
          setVisivel(true);
          observador.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -10% 0px" },
    );

    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const Tag = as as ElementType;

  return (
    <Tag
      {...rest}
      ref={ref}
      style={{ ...style, ...(atraso ? { transitionDelay: `${atraso}ms` } : {}) }}
      className={`transition-all duration-600 ease-(--curva) ${
        visivel ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
    >
      {children}
    </Tag>
  );
}

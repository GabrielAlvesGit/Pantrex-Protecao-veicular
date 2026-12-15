"use client";

import { AoRolar } from "./ao-rolar";
import type { ComponentProps } from "react";

export function SecaoAnimada({
  tag = "section",
  ...props
}: Omit<ComponentProps<typeof AoRolar>, "as"> & { tag?: NonNullable<ComponentProps<typeof AoRolar>["as"]> }) {
  return <AoRolar as={tag} {...props} />;
}
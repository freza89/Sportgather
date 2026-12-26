"use client";
import { useEffect } from "react";
import { useDemo } from "@/store";

export function StoreHydrator() {
  useEffect(() => {
    void useDemo.persist.rehydrate();
  }, []);
  return null;
}

"use client";
import { createContext, useContext } from "react";

export const PhoneFrameContext = createContext<HTMLElement | null>(null);
/** Elemen bingkai HP; null bila di luar layar mobile. */
export const usePhoneFrame = () => useContext(PhoneFrameContext);

"use client";

import { useEffect } from "react";
import { applyTheme } from "@/theme-generator";

export default function ThemeInitializer() {
    useEffect(() => {
        applyTheme();
    }, []);

    return null;
}

"use client";
import dynamic from "next/dynamic";

// The Chinese font stylesheet declares over 100 subsets. Load only on Chinese pages.
export default dynamic(() => import("./chinese-fonts"), { ssr: false });

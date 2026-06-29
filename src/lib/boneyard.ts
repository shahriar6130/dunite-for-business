import { configureBoneyard } from "boneyard-js/react";

// Global skeleton defaults. Match the warm parchment / dark wood palette
// used across the DUNITE site so loaders feel native, never jarring.
configureBoneyard({
  color: "#ece7df",
  darkColor: "#1f1c18",
  animate: "shimmer",
  shimmerColor: "#f5f1ea",
  darkShimmerColor: "#2a2620",
  speed: "1.8s",
  shimmerAngle: 110,
  stagger: 40,
  transition: 220,
});

// Import the generated bone registry (no-op until `npx boneyard-js build` runs).
import "@/bones/registry.js";

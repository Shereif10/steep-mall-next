"use client";

import { useEffect } from "react";
import { startExperience } from "@/lib/experience";

export function Experience() {
  useEffect(() => startExperience(), []);
  return null;
}

import type { Metadata } from "next";
import { publicEnv } from "./env";

export const SITE_NAME = "AlphaCut";
export const SITE_TAGLINE = "Retention-Engineered Video Editing Agency";
export const DEFAULT_DESCRIPTION =
  "Boutique video editing agency founded by Aymen and Amir. High-retention short-form (9:16) and long-form (16:9) editing for creators and brands.";

export interface BuildMetadataOptions {
  title: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
}

export function getSiteUrl(): URL {
  return new URL(publicEnv.webUrl);
}

/** Builds consistent OpenGraph, Twitter, canonical, and robots metadata per route. */
export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  noIndex = false,
}: BuildMetadataOptions): Metadata {
  const canonicalUrl = new URL(path, getSiteUrl()).toString();

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
        },
  };
}

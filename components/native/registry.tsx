import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import CookiesPage from "./CookiesPage";
import DestinyMatrixPage from "./DestinyMatrixPage";
import CompatibilityPage from "./CompatibilityPage";
import DisclaimerPage from "./DisclaimerPage";
import KarmicTailPage from "./KarmicTailPage";
import HowToCalculatePage from "./HowToCalculatePage";
import ArcanaCardsPage from "./ArcanaCardsPage";
import MethodologyPage from "./MethodologyPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/destiny-matrix-calculator/": DestinyMatrixPage,
  "/destiny-matrix-compatibility/": CompatibilityPage,
  "/disclaimer/": DisclaimerPage,
  "/karmic-tail-calculator/": KarmicTailPage,
  "/how-to-calculate-your-destiny-matrix/": HowToCalculatePage,
  "/arcana-cards/": ArcanaCardsPage,
  "/methodology/": MethodologyPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
};


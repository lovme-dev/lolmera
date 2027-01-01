import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { useAuth } from "@/features/midasbuy/hooks/useAuth";
const Screen = lazy(() => import("@/features/midasbuy/screens/CountryPubgPage"));
export const Route = createFileRoute("/midasbuy_/$countryCode_/buy_/pubgm_/$section")({ head: () => ({ meta: [{ title: "Midasbuy - PUBG Mobile UC Top Up" }, { name: "description", content: "Buy PUBG Mobile UC, gaming vouchers and top-ups with Midasbuy." }, { property: "og:title", content: "Midasbuy - PUBG Mobile UC Top Up" }, { property: "og:description", content: "Midasbuy gaming store and secure top-ups." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: Page });
function Page() { const { signOut } = useAuth(); const logout = () => { void signOut(); }; return <ClientOnly fallback={null}><Suspense fallback={null}><Screen onLogout={logout} /></Suspense></ClientOnly>; }

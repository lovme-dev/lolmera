import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { useAuth } from "@/features/midasbuy/hooks/useAuth";
const Screen = lazy(() => import("@/features/midasbuy/screens/GoogleAuthCallbackPage"));
export const Route = createFileRoute("/api_/auth_/callback_/google")({ head: () => ({ meta: [{ title: "Midasbuy - GoogleAuthCallback" }, { name: "description", content: "Buy PUBG Mobile UC, gaming vouchers and top-ups with Midasbuy." }, { property: "og:title", content: "Midasbuy - GoogleAuthCallback" }, { property: "og:description", content: "Midasbuy gaming store and secure top-ups." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: Page });
function Page() { const { signOut } = useAuth(); const logout = () => { void signOut(); }; return <ClientOnly fallback={null}><Suspense fallback={null}><Screen /></Suspense></ClientOnly>; }

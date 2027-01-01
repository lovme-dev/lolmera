import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/pricing")({ beforeLoad: () => { throw redirect({ href: "/midasbuy/pk/buy/pubgm", statusCode: 301 }); } });

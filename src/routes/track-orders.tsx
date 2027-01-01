import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/track-orders")({ beforeLoad: () => { throw redirect({ href: "/order-center", statusCode: 301 }); } });

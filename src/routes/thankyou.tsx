import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/thankyou")({ beforeLoad: () => { throw redirect({ href: "/thank-you", statusCode: 301 }); } });

import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Aneesh J | Portfolio" },
    {
      name: "description",
      content:
        "Frontend Developer Portfolio of Aneesh J – React, TypeScript, Three.js, Framer Motion.",
    },
  ];
}

export default function Home() {
  return <Welcome />;
}

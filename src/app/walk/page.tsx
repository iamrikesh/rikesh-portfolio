import Link from "next/link";
import type { Metadata } from "next";
import WalkEntry from "./WalkEntry";

export const metadata: Metadata = {
  title: "Walk the valley | Rikesh Puri",
  description:
    "Explore a 3D farm, school and café in Nepal and try sample YEDU and YAFE workstations.",
  alternates: { canonical: "/walk" },
  openGraph: {
    title: "Walk the valley | Rikesh Puri",
    url: "/walk",
    images: ["/cover.jpg"],
  },
};

export default function WalkPage() {
  return (
    <main id="main" className="frame flex-1 py-16">
      <h1 className="font-display text-4xl">Walk the valley</h1>
      <p className="mt-4 max-w-xl leading-relaxed">
        You’ll start outside the school. Walk to the door or press E to open it.
        Use the Go to menu to visit the farm, classrooms and café.
      </p>
      <p className="mt-4 text-muted">
        Opening the 3D walk requires JavaScript and WebGL 2.
      </p>
      <Link className="ink mt-6 inline-block" href="/#skills">
        Return to portfolio
      </Link>
      <WalkEntry />
    </main>
  );
}

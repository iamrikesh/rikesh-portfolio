import Link from "next/link";
import { pageMeta, StructuredData } from "../site";
import WalkEntry from "./WalkEntry";

export const metadata = pageMeta("/walk");

export default function WalkPage() {
  return (
    <main id="main" className="frame flex-1 py-16">
      <StructuredData path="/walk" />
      <h1 className="font-display text-4xl">
        Walk the Valley · A 3D village by Rikesh Puri
      </h1>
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
      <section className="max-w-xl py-8 leading-relaxed">
        <h2 className="text-2xl font-display">
          Explore the school, farm and café
        </h2>
        <p className="my-4">
          Try a sample YEDU attendance register, grow tomatoes in the kitchen
          garden or send a YAFE order to the café kitchen. The demos use sample
          data. You can also play volleyball, chess and Ludo.
        </p>
        <p>
          Click the scene to look around, use WASD to walk and E to interact.
          Press Escape to release the mouse. On a phone, drag the view and use
          the on-screen stick.
        </p>
        <p className="mt-4">
          Prefer reading? Browse{" "}
          <a className="ink" href="/projects">
            Rikesh’s software projects
          </a>{" "}
          or{" "}
          <a className="ink" href="/about">
            read his profile
          </a>
          .
        </p>
      </section>
      <WalkEntry />
    </main>
  );
}

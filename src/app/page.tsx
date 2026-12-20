import Timeline from "./Timeline";
import { pageMeta, StructuredData } from "./site";
export const metadata = pageMeta("/");
export default function Home() {
  return (
    <>
      <StructuredData path="/" />
      <Timeline />
    </>
  );
}

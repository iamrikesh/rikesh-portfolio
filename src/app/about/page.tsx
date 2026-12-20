import Image from "next/image";
import { Reading } from "@/components/PortfolioReading";
import { pageMeta, StructuredData } from "../site";
import "../reading.css";
export const metadata = pageMeta("/about");
export default function About() {
  return (
    <Reading>
      <StructuredData path="/about" />
      <section className="reading-lead">
        <div>
          <small>Kathmandu, Nepal</small>
          <h1>Rikesh Puri</h1>
          <p>
            I’m a software engineer and the co-founder and Chief Operating
            Officer of <a href="https://www.yukta.app/">Yukta Applications</a>.
            I lead operations for a team building software for schools,
            restaurants and cafés in Nepal.
          </p>
        </div>
        <Image
          src="/rikesh.webp"
          alt="Rikesh Puri"
          width={960}
          height={960}
          sizes="(max-width: 640px) 136px, 280px"
          loading="eager"
        />
      </section>
      <section>
        <small>December 2025 – present</small>
        <h2>Operations at Yukta Applications</h2>
        <p>
          I joined Yukta as co-founder and COO in December 2025. I plan
          projects, set priorities with the team and follow up on the decisions
          that affect our daily work.
        </p>
        <p>
          Take a school register. A teacher needs to mark a class quickly. The
          office needs an accurate record later. At a café, a server takes an
          order that the kitchen needs to prepare and the counter needs to bill.
          Those handoffs shape the questions I bring to our product team.
        </p>
        <a href="/projects#yukta">Explore YEDU and YAFE →</a>
      </section>
      <section>
        <small>Starting in 2024</small>
        <h2>Consulting and farming</h2>
        <p>
          In mid-2024, while completing my degree, I began working as an IT
          consultant and freelance developer. I built software for clients
          through Fiverr and Upwork. With local business owners, I focused on
          how a customer discovers a product online and contacts the seller.
        </p>
        <p>
          In 2025 I started farming. Suddenly I was asking the same question
          about my own produce. How could a grower tell a buyer what was ready
          while it was still fresh? Staff now handle daily operations, and I
          oversee key business decisions.
        </p>
        <a href="/walk">Try the harvest log in my 3D village →</a>
      </section>
      <section>
        <small>2016 – 2025</small>
        <h2>Education and engineering</h2>
        <p>
          I studied Plus Two Science at St. Xavier’s School in Jawalakhel from
          2016 to 2018. In 2019 I joined Nepal College of Information Technology
          (NCIT), where I completed my Bachelor of Engineering in Information
          Technology (BEIT) from Pokhara University in 2025.
        </p>
        <p>
          I’m registered with the Nepal Engineering Council. My engineering
          projects included a parking reservation app and a system for sharing
          medical records across providers.
        </p>
        <a href="/projects">Browse my software projects →</a>
      </section>
    </Reading>
  );
}

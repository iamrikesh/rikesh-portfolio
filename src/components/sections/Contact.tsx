import { profile } from "@/content/profile";

export function Contact() {
  return (
    <section id="contact" className="chapter">
      <h2 className="kicker">04 / Contact</h2>
      <div className="prose-block">
        <h3 className="headline">Get in touch</h3>
        <p>For a product demo or partnership, <a className="ink" href="https://www.yukta.app/contact">contact Yukta</a>. Interested in working with our team? Visit <a className="ink" href="https://www.yukta.app/career">Yukta careers</a>.</p>
        <div className="mt-7 flex flex-wrap items-center gap-6">
          <a href="https://www.linkedin.com/in/iamrikesh/" className="action">Connect on LinkedIn ↗</a>
          <a className="ink break-all" href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
      </div>
    </section>
  );
}

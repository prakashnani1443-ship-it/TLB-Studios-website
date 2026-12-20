import Link from "next/link";
import { process } from "@/lib/home-content";

export default function Process() {
  return (
    <section id="process" className="wrap process">
      <h2>How a project goes.</h2>
      <ol>
        {process.map((p) => (
          <li key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ol>
      <p className="own-system">
        We also build for ourselves. TLB-OS is our own system for clients,
        projects and tasks.{" "}
        <Link href="/work/tlb-os" className="link">See what it does</Link>
      </p>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, Preview, Section, Status } from "@/components/work/Parts";
import SiteFrame from "@/components/work/SiteFrame";
import { getProject, projects } from "@/lib/projects";

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const { title, summary: description, slug } = project;
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      title,
      description,
      url: `/work/${slug}`,
      images: [{ url: "/images/brand/og-image.png", width: 1200, height: 630, alt: "TLB Studios" }],
    },
    twitter: { title, description, images: ["/images/brand/og-image.png"] },
  };
}

export default async function WorkPage({ params }: PageProps) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <SiteFrame>
      <article>
        <Link className="line" href="/#work">
          All projects
        </Link>
        <h1>{project.title}</h1>
        <div className="two">
          <p className="lead">
            {project.problem} {project.answer}
          </p>
          <Status project={project} />
        </div>
        <div
          className={project.preview ? "spread" : "spread one"}
          tabIndex={0}
          role="group"
          aria-label={project.preview ? "Interface and architecture" : "Architecture"}
        >
          <Preview project={project} />
          <Section project={project} />
        </div>
        <Facts project={project} />
        <div className="lists">
          <section>
            <h2>What it covers</h2>
            <ul>
              {project.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>{project.status === "Planned" ? "Planned tools" : "Built with"}</h2>
            <ul>
              {project.tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        </div>
      </article>
      <aside className="onward">
        <h2>Something like this in your business?</h2>
        <div className="row">
          <Link className="btn" href="/#contact">
            Start a project
          </Link>
          <Link className="line" href={`/work/${next.slug}`}>
            Next: {next.title}
          </Link>
        </div>
      </aside>
    </SiteFrame>
  );
}

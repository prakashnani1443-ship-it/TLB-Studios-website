import type { Metadata } from "next";
import Link from "next/link";
import SiteFrame from "@/components/work/SiteFrame";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteFrame>
      <h1>This floor does not exist.</h1>
      <p className="lead">The address may have changed, or the page was never built.</p>
      <div className="row">
        <Link className="btn" href="/">
          Go to the ground floor
        </Link>
      </div>
    </SiteFrame>
  );
}

import type { ReactNode } from "react";

/** A section the camera travels through. The picture is the still for browsers without WebGL2. */
export default function Scene({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={className}>
      <div className="in">
        <picture>
          <source media="(max-width: 820px)" srcSet={`/images/stills/m-${id}.jpg`} />
          {/* hidden, and never fetched unless the engine cannot run */}
          <img
            className="post"
            src={`/images/stills/d-${id}.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>
        {children}
      </div>
    </section>
  );
}

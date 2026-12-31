import { useEffect, useRef, useState } from "react";

const page = "https://www.facebook.com/Chiefstoneconstruction";

export default function FacebookPreview() {
  const container = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    // Facebook sizes the timeline at load time, including after rotation.
    const observer = new ResizeObserver(([entry]) => {
      const size = Math.floor(entry.contentRect.width);
      setWidth(size >= 180 ? size : 0);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="facebook-preview" aria-labelledby="facebook-title">
      <div className="container">
        <div>
          <span className="build-preview-kicker"><span aria-hidden="true" />Chief Stone on Facebook</span>
          <h2 id="facebook-title">From the jobsite</h2>
          <p>See what we’re working on around Oklahoma City, from the first day of demolition to the final walkthrough.</p>
          <a className="build-preview-text-link" href={page} target="_blank" rel="noopener noreferrer">
            View updates on Facebook <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div ref={container} className="facebook-timeline">
          {width > 0 && (
            <iframe
              title="Chief Stone Construction Facebook posts"
              loading="lazy"
              width={width}
              height="500"
              src={`https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(page)}&tabs=timeline&width=${width}&height=500&adapt_container_width=true&small_header=true&hide_cover=false&show_facepile=false`}
            />
          )}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import Data from "@data/sections/renovation.json";
import { ConsultationLink } from "@components/ConsultationModal";

const RenovationSection = () => {
  const video = useRef(null);
  const stopped = useRef(false);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const player = video.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    function sync() {
      if (visible && !motion.matches && !stopped.current) player.play().catch(() => {});
      else player.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(player);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);

    };
  }, []);
  function toggle() {
    const player = video.current;
    stopped.current = !player.paused;
    if (stopped.current) player.pause();
    else player.play().catch(() => {});
  }
  return (
    <section className="gap renovation renovation-film" id="renovation">
        <video ref={video} muted playsInline loop preload="none" aria-hidden="true"
          poster="/videos/plans-3d.jpg" src="/videos/plans-3d.mp4"
          onPlay={() => setPaused(false)} onPause={() => setPaused(true)} />
        <button type="button" className="film-control" onClick={toggle}>{paused ? "Play video" : "Pause video"}</button>
        <div className="container">
        <div className="row">
            <div className="col-lg-12">
            <div className="reno-data">
                <h3>{Data.subtitle}</h3>
                <h2>{Data.title}</h2>
                <p>{Data.description}</p>
                <div className="bbtn">
                <ConsultationLink className="renovation-consultation-button">
                    <img className="circle-layer" src={Data.image_circle_text.url} alt="" aria-hidden="true" />
                    <i className="fa-solid fa-arrow-up-long" aria-hidden="true"></i>
                    <span className="consultation-sr-only">Request a free consultation</span>
                </ConsultationLink>
                </div>
            </div>
            </div>
        </div>
        </div>
    </section>
  );
};

export default RenovationSection;
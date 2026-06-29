import { useEffect, useRef } from "react";
import { GraduationCap, Landmark, Users2 } from "lucide-react";
import curzonHall from "@/assets/curzon-hall.jpeg";

export function HeritageSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = root.querySelectorAll<HTMLElement>(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const stats = [
    { icon: Landmark, k: "1921", v: "Founded" },
    { icon: GraduationCap, k: "37k+", v: "Students today" },
    { icon: Users2, k: "500k+", v: "Living alumni" },
  ];

  return (
    <section ref={rootRef} className="relative overflow-hidden border-t border-border bg-background">
      <div className="absolute inset-0 grid-lines opacity-40" />
      <div className="container-prose relative py-24 md:py-32">
        <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
          {/* Image */}
          <div className="reveal relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-elegant">
              <img
                src={curzonHall}
                alt="Curzon Hall, the iconic British-era heritage building of the University of Dhaka"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-primary-foreground">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] opacity-80">Curzon Hall</p>
                  <p className="font-display text-lg">University of Dhaka</p>
                </div>
                <span className="rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-2.5 py-1 text-[10px] uppercase tracking-widest backdrop-blur">
                  Est. 1921
                </span>
              </div>
            </div>
            {/* soft glow accent */}
            <div className="pointer-events-none absolute -bottom-8 -left-6 h-40 w-40 rounded-full bg-gradient-red opacity-20 blur-3xl" />
          </div>

          {/* Copy */}
          <div>
            <span className="reveal text-xs font-semibold uppercase tracking-widest text-primary">
              Rooted at Dhaka University
            </span>
            <h2 className="reveal reveal-delay-1 mt-3 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">
              A century of <span className="text-gradient-red">scholars, leaders</span>, and changemakers.
            </h2>
            <p className="reveal reveal-delay-2 mt-5 max-w-md text-muted-foreground">
              From the corridors of Curzon Hall to today's startups and global firms — DUNITE
              continues a hundred-year tradition of connecting Dhaka University's brightest with
              the work that matters.
            </p>

            <dl className="reveal reveal-delay-3 mt-10 grid grid-cols-3 gap-4 border-t border-border pt-8">
              {stats.map((s) => (
                <div key={s.v} className="flex flex-col">
                  <s.icon className="size-4 text-primary" />
                  <dt className="mt-3 font-display text-2xl font-semibold text-foreground md:text-3xl">{s.k}</dt>
                  <dd className="mt-1 text-xs text-muted-foreground">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

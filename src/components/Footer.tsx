import { nav, site } from "@/data/site";
import { ClubLogoMark, IconArrow, IconInstagram, IconLinkedIn, IconX, Logo } from "./ui/Icons";
import Reveal from "./ui/Reveal";
import TorchTitle from "./ui/TorchTitle";

const socials = [
  { ...site.socials.instagram, Icon: IconInstagram, name: "Instagram" },
  { ...site.socials.linkedin, Icon: IconLinkedIn, name: "LinkedIn" },
  { ...site.socials.x, Icon: IconX, name: "X" },
];

export default function Footer({ session }: { session: string }) {
  return (
    <footer className="relative mt-10 overflow-hidden">
      <div aria-hidden className="pointer-events-none mx-auto mb-10 h-px max-w-5xl bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div id="finish" className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="glass-strong relative overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12 md:py-20">
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-surface p-2">
              <ClubLogoMark className="h-full w-full" />
            </div>

            <span className="eyebrow">{site.college}</span>
            <TorchTitle className="section-title mx-auto mt-3 max-w-3xl text-4xl sm:text-6xl">
              Keep breaking codes. <span className="text-gradient">Keep creating.</span>
            </TorchTitle>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Built by {site.name} at RBU Nagpur. Explore our four wings, check past events, or say hi on socials.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href="#top" className="btn-primary">
                Back to top <IconArrow className="h-4 w-4 -rotate-90" />
              </a>
              <a href={site.socials.instagram.href} target="_blank" rel="noreferrer" className="btn-ghost">
                Follow @thecodebreakers
              </a>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mx-auto mt-20 max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-10 border-t border-white/8 pt-10 md:flex-row">
          <div className="max-w-sm space-y-3">
            <Logo showSub />
            <p className="text-sm text-muted">{site.tagline} {site.college}.</p>
          </div>
          <div className="flex gap-16">
            <div>
              <div className="mb-3 text-xs font-medium uppercase tracking-wider text-subtle">Explore</div>
              <ul className="space-y-2 text-sm">
                {nav.map((n) => (
                  <li key={n.id}>
                    <a href={`#${n.id}`} className="text-muted transition-colors hover:text-ink">{n.label}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="mb-3 text-xs font-medium uppercase tracking-wider text-subtle">Follow</div>
              <ul className="space-y-2 text-sm">
                {socials.map((s) => (
                  <li key={s.name}>
                    <a href={s.href} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-muted transition-colors hover:text-ink">
                      <s.Icon className="h-4 w-4" /> {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none mt-14 select-none overflow-hidden px-4 text-center">
        <div className="mx-auto max-w-7xl bg-gradient-to-b from-white/35 via-white/15 to-accent/20 bg-clip-text py-3 font-display text-[10.8vw] font-bold leading-[0.92] tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.22)] sm:text-[9.6vw] xl:text-[8.1rem]">
          CODEBREAKERS
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-subtle sm:flex-row sm:px-8">
        <span>© {session.replace("-", "–")} The CodeBreakers Club. All rights reserved.</span>
        <span>Ramdeobaba University · Nagpur</span>
      </div>
    </footer>
  );
}

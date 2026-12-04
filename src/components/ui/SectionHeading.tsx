import Reveal from "./Reveal";
import TorchTitle from "./TorchTitle";

export default function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "left",
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
  align?: "left" | "center";
  cmd?: string;
}) {
  const center = align === "center";
  return (
    <Reveal className={`mb-12 flex flex-col gap-4 md:mb-16 ${center ? "items-center text-center" : ""}`}>
      <div className="flex items-center gap-3">
        <span className="h-px w-6 bg-accent/70" />
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <TorchTitle className={`section-title text-4xl sm:text-5xl md:text-6xl ${center ? "max-w-3xl" : "max-w-4xl"}`}>
        {title}
      </TorchTitle>
      {sub && <p className="max-w-2xl text-base text-muted md:text-lg">{sub}</p>}
    </Reveal>
  );
}

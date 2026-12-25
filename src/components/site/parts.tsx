import { useEffect, useRef, useState, type ReactNode } from "react";
import logoAsset from "@/assets/vynaro-prime-logo.png.asset.json";
import { isValidPhone, submitLead, whatsappUrl, type Property } from "@/lib/properties";
import { cn } from "@/lib/utils";

export function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

export function Heading({ eyebrow, title, copy }: { eyebrow?: string; title: string; copy?: string }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="mt-5 whitespace-pre-line text-4xl md:text-5xl lg:text-6xl">{title}</h2>
      {copy && <p className="mt-5 max-w-xl text-muted-foreground">{copy}</p>}
    </div>
  );
}

export function Brand({ onClick, href = "#home" }: { onClick?: (event: React.MouseEvent) => void; href?: string }) {
  return (
    <a href={href} onClick={onClick} className="group flex items-center gap-3">
      <span className="brand-mark grid size-11 shrink-0 place-items-center border border-gold/40 bg-burgundy transition-colors duration-300 group-hover:border-gold">
        <img src={logoAsset.url} alt="" className="h-7 w-auto" />
      </span>
      <strong className="font-serif text-xl font-semibold tracking-[0.14em] uppercase">Vynaro Prime</strong>
    </a>
  );
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    document.documentElement.classList.add("reveal-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} data-reveal className={className} style={{ ["--reveal-delay" as string]: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function LeadForm({ source, propertyName }: { source: string; propertyName: string }) {
  const [lead, setLead] = useState({ name: "", phone: "" });
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const valid = Boolean(lead.name.trim()) && isValidPhone(lead.phone);

  const handleSubmit = async () => {
    if (!lead.name.trim()) return setStatus("Please enter your name.");
    if (!isValidPhone(lead.phone)) return setStatus("Please enter a valid 10-digit phone number.");
    const submittedName = lead.name.trim();
    setSending(true);
    try {
      await submitLead({ name: submittedName, phone: lead.phone.trim(), propertyName, source });
      setSubmitted(true);
      setStatus(`Thanks ${submittedName}, your request is saved. Our advisor will call you shortly.`);
    } catch {
      setStatus("We could not save your request. Please call the advisor directly.");
    } finally {
      setSending(false);
    }
  };

  if (submitted) {
    return (
      <p role="status" className="border-l-2 border-emerald bg-sand px-4 py-4 text-sm">
        {status}
      </p>
    );
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit();
      }}
    >
      <label>
        <span className="field-label">Full name</span>
        <input
          className="field-input"
          value={lead.name}
          onChange={(event) => setLead((current) => ({ ...current, name: event.target.value }))}
          placeholder="Your name"
          autoComplete="name"
        />
      </label>
      <label>
        <span className="field-label">Phone number</span>
        <input
          className="field-input"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={lead.phone}
          onChange={(event) =>
            setLead((current) => ({ ...current, phone: event.target.value.replace(/\D/g, "").slice(0, 10) }))
          }
          placeholder="10-digit phone number"
          autoComplete="tel-national"
        />
      </label>
      <button type="submit" className="btn btn-primary w-full" disabled={!valid || sending}>
        Request callback <Arrow />
      </button>
      {status && (
        <p role="alert" className="text-sm text-destructive">
          {status}
        </p>
      )}
    </form>
  );
}

export function ContactActions({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-px bg-border text-xs font-semibold tracking-[0.14em] uppercase sm:grid-cols-2", className)}>
      <a className="bg-card px-4 py-4 text-center transition-colors duration-300 hover:bg-sand hover:text-burgundy" href={whatsappUrl} target="_blank" rel="noreferrer">
        WhatsApp Advisor
      </a>
      <a className="bg-card px-4 py-4 text-center transition-colors duration-300 hover:bg-sand hover:text-burgundy" href="tel:+919769017399">
        Call +91 9769017399
      </a>
    </div>
  );
}

export function PropertyCard({
  item,
  compact = false,
  onViewDetails,
}: {
  item: Property;
  compact?: boolean;
  onViewDetails: (item: Property) => void;
}) {
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryActive, setGalleryActive] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = item.gallery.length;

  useEffect(() => {
    if (!galleryActive || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setGalleryIndex((current) => (current + 1) % count), 1400);
    return () => window.clearInterval(timer);
  }, [galleryActive, count]);

  const changeImage = (direction: number) => setGalleryIndex((current) => (current + direction + count) % count);
  const current = item.gallery[galleryIndex] ?? item.image;

  return (
    <article className="property-card group/card flex flex-col border border-border bg-card shadow-soft transition-[transform,box-shadow,border-color] duration-500 ease-quiet hover:-translate-y-1 hover:border-gold hover:shadow-lift">
      <div
        className={cn("relative overflow-hidden bg-sand", compact ? "aspect-[4/3]" : "aspect-[4/5]")}
        onMouseEnter={() => setGalleryActive(true)}
        onMouseLeave={() => setGalleryActive(false)}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchStartX.current === null) return;
          const distance = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
          if (Math.abs(distance) > 40) changeImage(distance > 0 ? -1 : 1);
          touchStartX.current = null;
        }}
      >
        <img
          key={current}
          src={current}
          loading="lazy"
          alt={`${item.name}, image ${galleryIndex + 1} of ${count}`}
          className="img-swap size-full object-cover transition-transform duration-[900ms] ease-quiet group-hover/card:scale-[1.04]"
        />
        <span className="absolute top-4 left-4 bg-burgundy px-3 py-1.5 text-[0.625rem] font-semibold tracking-[0.18em] text-ivory uppercase">
          {item.type}
        </span>
        <span className="absolute top-4 right-4 bg-charcoal/70 px-2.5 py-1 text-[0.6875rem] tracking-widest text-ivory">
          {galleryIndex + 1} / {count}
        </span>
        <button type="button" onClick={() => changeImage(-1)} aria-label={`Previous image of ${item.name}`} className="gallery-control absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center bg-ivory/90 text-charcoal opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 focus-visible:opacity-100">
          ←
        </button>
        <button type="button" onClick={() => changeImage(1)} aria-label={`Next image of ${item.name}`} className="gallery-control absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center bg-ivory/90 text-charcoal opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 focus-visible:opacity-100">
          →
        </button>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-charcoal/70 to-transparent px-4 pt-10 pb-4">
          <div className="flex gap-1.5">
            {item.gallery.map((_, index) => (
              <button
                type="button"
                key={index}
                onClick={() => setGalleryIndex(index)}
                aria-label={`Show image ${index + 1} of ${item.name}`}
                className={cn("h-0.5 w-5 transition-colors duration-300", galleryIndex === index ? "bg-gold" : "bg-ivory/50")}
              />
            ))}
          </div>
          <span className="hidden text-[0.625rem] font-semibold tracking-[0.18em] text-ivory uppercase opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 md:inline">
            Hover to explore <Arrow />
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <strong className="font-serif text-2xl font-semibold text-burgundy">{item.price}</strong>
        <h3 className="mt-2 text-lg font-semibold">{item.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{item.location}</p>
        <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">{item.meta}</p>
        <button type="button" className="link-line mt-4 self-start" onClick={() => onViewDetails(item)}>
          View Details <Arrow />
        </button>
      </div>
    </article>
  );
}

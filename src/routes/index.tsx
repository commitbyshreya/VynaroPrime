import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import agentAsset from "@/assets/bk-shedge.webp.asset.json";
import logoAsset from "@/assets/vynaro-prime-logo.png.asset.json";
import heroAsset from "@/assets/mumbai-architectural-dusk.webp.asset.json";
import { AdvisorModal, Directory, PropertyDetail } from "@/components/site/overlays";
import { Arrow, Brand, Eyebrow, Heading, PropertyCard, Reveal } from "@/components/site/parts";
import { fetchListings, images, whatsappUrl, type Property } from "@/lib/properties";
import { cn } from "@/lib/utils";

// Set VITE_HERO_VIDEO_URL to the final MP4/WebM asset URL when supplied.
function HeroVisual() {
  const [canPlay, setCanPlay] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [useOriginalImage, setUseOriginalImage] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const posterUrl = useOriginalImage ? images.skyline : heroAsset.url;
  const videoUrl = import.meta.env["VITE_HERO_VIDEO_URL"] as string | undefined;
  useEffect(() => {
    // A failed server-rendered image may finish before React attaches onError.
    if (imageRef.current?.complete && imageRef.current.naturalWidth === 0) setUseOriginalImage(true);
    const desktop = window.matchMedia("(min-width: 768px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setCanPlay(desktop.matches && !motion.matches);
    update();
    desktop.addEventListener("change", update);
    motion.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      motion.removeEventListener("change", update);
    };
  }, []);
  return <>
    <img ref={imageRef} src={posterUrl} alt="" fetchPriority="high" width={1792} height={1008} className="hero-image absolute inset-0 size-full object-cover object-[58%_center] md:object-center"
      onError={() => setUseOriginalImage(true)} />
    {videoUrl && canPlay && !failed && <video
      className={cn("hero-video transition-opacity duration-300", ready ? "opacity-100" : "opacity-0")}
      src={videoUrl} poster={posterUrl} autoPlay muted loop playsInline preload="metadata"
      onPlaying={() => setReady(true)} onError={() => setFailed(true)} aria-hidden="true"
    />}
  </>;
}

const description = "Independent residential, luxury and investment property advice across Mumbai.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => {
    const out: { dir?: string; property?: string } = {};
    const dir = search["dir"];
    const property = search["property"];
    if (typeof dir === "string" && dir) out.dir = dir;
    if (typeof property === "string" && property) out.property = property;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Vynaro Prime — Beyond Properties" },
      { name: "description", content: description },
      { property: "og:title", content: "Vynaro Prime — Beyond Properties" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:image", content: images.skyline },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: images.skyline },
    ],
  }),
  component: Index,
});

const nav = ["Buy", "Commercial", "Luxury", "Projects", "About"];
const bhks = ["Any", "1 BHK", "2 BHK", "3 BHK", "4 BHK", "5+ BHK"];
const categories = [
  ["01", "Buy", "Residences chosen for everyday ease and long-term value.", "1,280+ homes", "#buy"],
  ["02", "Projects", "New launches and landmark developments in high-demand pockets.", "126 launches", "#projects"],
  ["03", "Commercial", "Premium offices and retail spaces ready to scale with your business.", "840+ spaces", "#commercial"],
  ["04", "Luxury", "Private collection of signature homes and penthouses.", "Curated picks", "#luxury"],
] as const;
const advisory = [
  ["01", "Shortlist with intent", "We filter only homes and spaces aligned with your budget, timing and lifestyle."],
  ["02", "Negotiate with certainty", "Local insight helps you act confidently in high-demand micro-markets."],
  ["03", "Assess the full picture", "We look beyond aesthetics to location, returns, title clarity and future value."],
  ["04", "Stay supported", "From first enquiry to final paperwork, your advisor remains involved and proactive."],
] as const;

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const opened = useRef(0);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchTab, setSearchTab] = useState("Buy");
  const [searchCategory, setSearchCategory] = useState("Buy");
  const [selectedBhk, setSelectedBhk] = useState("Any");
  const [results, setResults] = useState(false);
  const [advisorOpen, setAdvisorOpen] = useState(false);

  const { data: listings = [] } = useQuery({ queryKey: ["listings"], queryFn: fetchListings, retry: false, staleTime: 60_000 });

  const directoryType = search.dir ?? null;
  const property = search.property ? (listings.find((item) => item.name === search.property) ?? null) : null;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 70);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu || property || directoryType ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu, property, directoryType]);

  const openDirectory = (type: string) => {
    opened.current += 1;
    void navigate({ to: ".", search: (prev) => ({ ...prev, dir: type }), resetScroll: false });
  };
  const openProperty = (item: Property) => {
    opened.current += 1;
    void navigate({ to: ".", search: (prev) => ({ ...prev, property: item.name }), resetScroll: false });
  };
  const closeOverlay = useCallback(
    (key: "dir" | "property") => {
      if (opened.current > 0) {
        opened.current -= 1;
        router.history.back();
      } else {
        void navigate({
          to: ".",
          search: (prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          },
          replace: true,
          resetScroll: false,
        });
      }
    },
    [navigate, router],
  );
  const closeProperty = useCallback(() => closeOverlay("property"), [closeOverlay]);

  const showSearchResults = () => {
    setSearchCategory(searchTab);
    setResults(true);
    openDirectory("search");
  };

  const by = (category: string) => listings.filter((item) => item.category === category);
  const homeListings = by("buy");
  const projectListings = by("projects");
  const commercialListings = by("commercial");
  const luxuryCollection = by("luxury");
  const solid = scrolled || menu;

  return (
    <main id="home" className="overflow-x-clip pb-14 md:pb-0">
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-30 transition-[background-color,color,box-shadow,border-color] duration-300 ease-quiet",
          solid ? "border-b border-border bg-background/92 text-foreground shadow-soft backdrop-blur-md" : "border-b border-transparent text-ivory",
        )}
      >
        <div className={cn("shell flex items-center justify-between transition-[height] duration-300 ease-quiet", solid ? "h-16" : "h-20")}>
          <Brand />
          <nav className="hidden items-center gap-9 lg:flex">
            {nav.map((item) => (
              <a key={item} className="nav-link" href={`#${item.toLowerCase()}`}>
                {item}
              </a>
            ))}
          </nav>
          <div className="hidden lg:block">
            <button type="button" className={cn("btn btn-sm", solid ? "btn-primary" : "border-gold/70 text-ivory hover:bg-ivory hover:text-burgundy")} onClick={() => setAdvisorOpen(true)}>
              Contact Advisor
            </button>
          </div>
          <button className="grid size-11 place-items-center lg:hidden" onClick={() => setMenu(!menu)} aria-label="Toggle navigation" aria-expanded={menu}>
            <span className="relative block h-3 w-6">
              <span className={cn("absolute inset-x-0 top-0 h-px bg-current transition-transform duration-300", menu && "translate-y-1.5 rotate-45")} />
              <span className={cn("absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-300", menu && "-translate-y-1.5 -rotate-45")} />
            </span>
          </button>
        </div>
      </header>

      <div className={cn("fixed inset-0 z-20 flex flex-col overflow-y-auto bg-background px-5 pt-24 pb-8 transition-[opacity,visibility] duration-300 lg:hidden", menu ? "visible opacity-100" : "invisible opacity-0")}>
        <Eyebrow>Explore Mumbai Real Estate</Eyebrow>
        <div className="mt-6 flex flex-col">
          {nav.map((item, index) => (
            <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenu(false)} className="flex items-baseline gap-4 border-b border-border py-5 font-serif text-3xl">
              <small className="font-sans text-xs tracking-widest text-gold-deep">0{index + 1}</small>
              {item}
              <span className="ml-auto text-lg text-gold-deep">＋</span>
            </a>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-primary mt-8"
          onClick={() => {
            setMenu(false);
            setAdvisorOpen(true);
          }}
        >
          Talk to an Advisor <Arrow />
        </button>
        <div className="mt-6 grid grid-cols-3 gap-px border border-border bg-border text-center text-xs font-semibold tracking-[0.14em] uppercase">
          <a className="bg-card py-4" href="tel:+919769017399">Call</a>
          <a className="bg-card py-4" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>
          <a className="bg-card py-4" href="mailto:hello@anikamehra.com">Email</a>
        </div>
      </div>

      <section className="on-dark relative flex min-h-[92svh] flex-col justify-end overflow-hidden bg-charcoal text-ivory">
        <HeroVisual />
        <div className="absolute inset-0 bg-linear-to-r from-burgundy-deep/75 via-charcoal/35 to-charcoal/10" />
        <div className="absolute inset-0 bg-linear-to-t from-charcoal/75 via-transparent to-charcoal/35" />
        <div className="shell relative pt-36 pb-40 md:pb-48">
          <div className="rise max-w-3xl">
            <Eyebrow>Mumbai Real Estate Advisory</Eyebrow>
            <h1 className="mt-6 text-5xl md:text-7xl lg:text-[5.25rem]">
              Find a home worth staying in.
              <br />
              <em className="text-gold">Curated for your next move.</em>
            </h1>
            <p className="mt-7 max-w-xl text-base text-ivory/85 md:text-lg">
              From investment-ready apartments to iconic commercial spaces and private luxury listings, we help you buy with clarity.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a className="btn btn-primary" href="#buy">
                Explore Properties <Arrow />
              </a>
              <button type="button" className="link-line light" onClick={() => setAdvisorOpen(true)}>
                Speak to an Advisor <Arrow />
              </button>
            </div>
          </div>
          <div className="mt-14 hidden flex-wrap gap-x-10 gap-y-2 border-t border-ivory/20 pt-5 text-[0.6875rem] font-semibold tracking-[0.22em] text-ivory/75 uppercase md:flex">
            <span>Independent advice</span>
            <span>Local market insight</span>
            <span>Private opportunities</span>
          </div>
        </div>
      </section>

      <section className="shell relative z-10 -mt-24 md:-mt-28">
        <div className="property-search border border-border bg-card shadow-lift">
          <div className="flex overflow-x-auto bg-burgundy-deep" role="tablist" aria-label="Property type">
            {["Buy", "Commercial", "Luxury", "Projects"].map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={searchTab === tab}
                className={cn(
                  "relative min-h-12 shrink-0 px-6 text-xs font-semibold tracking-[0.16em] uppercase transition-colors duration-300 md:px-8",
                  searchTab === tab ? "bg-card text-burgundy" : "text-ivory/70 hover:text-ivory",
                )}
                onClick={() => setSearchTab(tab)}
              >
                {tab}
                {searchTab === tab && <span className="absolute inset-x-0 top-0 h-0.5 bg-emerald" />}
              </button>
            ))}
          </div>
          <div className="grid gap-6 p-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] md:items-end md:p-8">
            <label>
              <small className="field-label">Location / Area</small>
              <input
                className="field-input"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") showSearchResults();
                }}
                placeholder="Enter location or area..."
              />
            </label>
            <label>
              <small className="field-label">Budget</small>
              <select className="field-input cursor-pointer">
                <option>Any budget</option>
                <option>₹1 Cr – ₹1.5 Cr</option>
                <option>₹1.5 Cr – ₹2 Cr</option>
                <option>₹2 Cr – ₹3 Cr</option>
                <option>₹3 Cr – ₹4 Cr</option>
                <option>₹4 Cr – ₹5 Cr</option>
                <option>₹5 Cr+</option>
              </select>
            </label>
            <button type="button" className="btn btn-primary" onClick={showSearchResults}>
              Search <Arrow />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border px-6 py-5 md:px-8">
            <small className="field-label mr-3">Bedrooms</small>
            {bhks.map((bhk) => (
              <button
                key={bhk}
                aria-pressed={selectedBhk === bhk}
                className={cn(
                  "bedroom-option min-h-10 border px-4 text-xs font-medium transition-colors duration-300",
                  selectedBhk === bhk ? "border-emerald bg-emerald/10 text-charcoal" : "border-border hover:border-gold",
                )}
                onClick={() => setSelectedBhk(bhk)}
              >
                {bhk}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="shell section-pad scroll-mt-20" id="buy">
        <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(([num, title, copy, count, href], index) => (
            <Reveal key={title} delay={index * 90} className="h-full">
              <a
                href={href}
                className={cn(
                  "group flex h-full min-h-64 flex-col p-7 transition-colors duration-500 ease-quiet",
                  index === 3 ? "on-dark bg-burgundy text-ivory hover:bg-burgundy-deep" : "bg-card hover:bg-sand",
                )}
              >
                <div className="flex items-start justify-between text-gold-deep">
                  <span className={cn("font-serif text-2xl", index === 3 && "text-gold")}>{num}</span>
                  <span className={cn("transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1", index === 3 && "text-gold")}>
                    <Arrow />
                  </span>
                </div>
                <div className="mt-auto pt-10">
                  <h3 className="font-serif text-3xl font-medium">{title}</h3>
                  <p className={cn("mt-3 text-sm", index === 3 ? "text-ivory/75" : "text-muted-foreground")}>{copy}</p>
                  <small className={cn("mt-6 block border-t pt-4 text-[0.6875rem] font-semibold tracking-[0.2em] uppercase", index === 3 ? "border-ivory/20 text-gold" : "border-border text-gold-deep")}>
                    {count}
                  </small>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-sand" id="homes">
        <div className="shell section-pad">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Heading
              eyebrow={results ? "Search results · 48 matches" : "Fresh on the market"}
              title={results ? `${selectedBhk} homes in Mumbai` : "Trending homes in Mumbai"}
              copy="Hand-picked for space, location and design — selected to help you move faster and decide with confidence."
            />
            <button type="button" className="link-line self-start md:self-end" onClick={() => openDirectory("homes")}>
              See all homes <Arrow />
            </button>
          </Reveal>
          {homeListings.length > 0 && (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {homeListings.slice(0, 4).map((item) => (
                <PropertyCard item={item} key={item.name} onViewDetails={openProperty} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="scroll-mt-16" id="projects">
        <div className="shell section-pad">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Heading eyebrow="Signature projects" title="Upcoming developments worth watching." copy="Limited-release residences designed for location, long-term value, and elevated everyday living." />
            <button type="button" className="link-line self-start md:self-end" onClick={() => openDirectory("projects")}>
              See all projects <Arrow />
            </button>
          </Reveal>
          {projectListings.length > 0 && (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {projectListings.slice(0, 4).map((item) => (
                <PropertyCard item={item} compact key={item.name} onViewDetails={openProperty} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="scroll-mt-16 border-t border-border bg-sand" id="commercial">
        <div className="shell section-pad">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Heading eyebrow="Commercial real estate" title="Spaces built for ambition." copy="Offices, retail and workspaces positioned for growth, visibility and long-term value in Mumbai's strongest corridors." />
            <button type="button" className="link-line self-start md:self-end" onClick={() => openDirectory("commercial")}>
              See all commercial <Arrow />
            </button>
          </Reveal>
          {commercialListings.length > 0 && (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {commercialListings.slice(0, 3).map((space) => (
                <article className="commercial-card group border border-border bg-card shadow-soft transition-[transform,box-shadow,border-color] duration-500 ease-quiet hover:-translate-y-1 hover:border-gold hover:shadow-lift" key={space.name}>
                  <div className="aspect-[16/10] overflow-hidden">
                    <img src={space.image} alt={space.name} loading="lazy" className="size-full object-cover transition-transform duration-[900ms] ease-quiet group-hover:scale-[1.04]" />
                  </div>
                  <div className="p-6">
                    <span className="field-label">{space.location}</span>
                    <h3 className="mt-2 font-serif text-2xl font-medium">{space.name}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{space.meta}</p>
                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4">
                      <strong className="font-serif text-xl text-burgundy">{space.price}</strong>
                      <button className="link-line" onClick={() => openProperty(space)}>
                        View details <Arrow />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="on-dark scroll-mt-16 bg-burgundy text-ivory" id="luxury">
        <div className="shell section-pad">
          <Reveal className="max-w-3xl">
            <Eyebrow>The Private Collection</Eyebrow>
            <h2 className="mt-5 text-4xl md:text-6xl">
              Exceptional addresses.
              <br />
              <em className="text-gold">Curated for discerning buyers.</em>
            </h2>
            <p className="mt-6 max-w-xl text-ivory/80">Rare homes, quietly represented. Each residence is selected for provenance, architecture and lifestyle fit.</p>
            <button type="button" className="link-line light mt-8" onClick={() => openDirectory("luxury")}>
              See all luxury <Arrow />
            </button>
          </Reveal>
          {luxuryCollection.length > 0 && (
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {luxuryCollection.slice(0, 4).map((item) => (
                <button className="luxury-card group relative flex aspect-[3/4] flex-col justify-between overflow-hidden border border-gold/30 p-6 text-left transition-colors duration-500 hover:border-gold" onClick={() => openProperty(item)} key={item.name}>
                  <img src={item.image} alt={item.name} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-[900ms] ease-quiet group-hover:scale-[1.04]" />
                  <span className="absolute inset-0 bg-linear-to-t from-charcoal/90 via-charcoal/30 to-charcoal/40" />
                  <span className="relative text-[0.625rem] font-semibold tracking-[0.2em] text-gold uppercase">Private residence · {item.location}</span>
                  <div className="relative">
                    <h3 className="font-serif text-3xl font-medium">{item.name}</h3>
                    <p className="mt-2 text-sm text-ivory/75">{item.meta}</p>
                    <strong className="mt-3 block font-serif text-xl text-gold">{item.price}</strong>
                    <i className="mt-4 block text-[0.6875rem] font-semibold tracking-[0.18em] uppercase not-italic">
                      View residence <Arrow />
                    </i>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="scroll-mt-16" id="about">
        <div className="shell section-pad">
          <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
            <Heading eyebrow="Why Vynaro Prime" title={"More than listings.\nBetter decisions."} />
            <p className="max-w-md text-muted-foreground md:justify-self-end">
              Thoughtful guidance designed to reduce friction, speed up decisions, and keep your property journey focused.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {advisory.map(([num, title, copy], index) => (
              <Reveal key={title} delay={index * 90} className="h-full">
                <article className="group h-full bg-card p-7 transition-colors duration-500 hover:bg-sand">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-2xl text-gold-deep">{num}</span>
                    <div className="grid size-11 place-items-center border border-gold/60 text-lg text-burgundy transition-colors duration-300 group-hover:border-emerald group-hover:text-emerald" aria-hidden="true">
                      ⌂
                    </div>
                  </div>
                  <h3 className="mt-10 font-serif text-2xl font-medium capitalize">{title}</h3>
                  <p className="mt-3 text-sm text-muted-foreground">{copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="scroll-mt-16 border-t border-border bg-sand" id="contact">
        <div className="shell section-pad grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-20">
          <Reveal>
            <Eyebrow>Independent Mumbai Property Advisor</Eyebrow>
            <h2 className="mt-5 text-4xl md:text-6xl">
              Your property needs,
              <br />
              <em className="text-burgundy">over time.</em>
            </h2>
            <p className="mt-6 max-w-xl text-muted-foreground">
              From your next home to your family's property holdings, get thoughtful guidance for buying, selling, leasing and managing property.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <button type="button" className="btn btn-primary" onClick={() => setAdvisorOpen(true)}>
                Talk to an Advisor <Arrow />
              </button>
              <a className="link-line" href={whatsappUrl} target="_blank" rel="noreferrer">
                WhatsApp <Arrow />
              </a>
              <a className="link-line" href="tel:+919769017399">
                Call <Arrow />
              </a>
            </div>
          </Reveal>
          <Reveal delay={120} className="relative">
            <div className="absolute -top-3 -right-3 bottom-8 left-8 border border-gold/60" aria-hidden="true" />
            <div className="relative aspect-[3/4] overflow-hidden bg-burgundy">
              <img src={agentAsset.url} alt="BK Shedge, Mumbai property advisor" loading="lazy" className="size-full object-cover object-top" />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-charcoal/90 to-transparent px-6 pt-16 pb-6 text-[0.6875rem] tracking-[0.2em] text-ivory/80 uppercase">
                <strong className="block font-serif text-2xl font-medium tracking-normal text-ivory normal-case">BK Shedge</strong>
                Founder & Client Advisor
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="on-dark bg-charcoal text-ivory">
        <div className="shell grid gap-12 py-16 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:py-20">
          <div>
            <span className="grid size-16 place-items-center border border-gold/40 bg-burgundy">
              <img src={logoAsset.url} alt="Vynaro Prime" className="h-10 w-auto" loading="lazy" />
            </span>
            <h3 className="mt-8 font-serif text-4xl leading-tight font-medium md:text-5xl">
              Property decisions,
              <br />
              made with perspective.
            </h3>
            <p className="mt-5 max-w-md text-ivory/70">Independent residential, luxury and investment property advice across Mumbai.</p>
            <a className="link-line light mt-6" href="tel:+919769017399">
              +91 9769017399
            </a>
          </div>
          <div className="flex flex-col gap-3 md:justify-self-end">
            <small className="field-label mb-2 text-gold">Explore</small>
            {["Buy", "Projects", "Luxury", "Commercial"].map((item) => (
              <a key={item} className="nav-link self-start text-base" href={`#${item.toLowerCase()}`}>
                {item}
              </a>
            ))}
          </div>
        </div>
        <div className="border-t border-ivory/15">
          <div className="shell flex flex-col gap-4 py-6 text-[0.6875rem] tracking-[0.16em] text-ivory/60 uppercase md:flex-row md:items-center md:justify-between">
            <span>© 2026 BK Shedge Property Advisory</span>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-ivory/85">
              <a className="nav-link" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>
              <a className="nav-link" href="mailto:vynaroprime@gmail.com">Email</a>
              <a className="nav-link" href="https://www.instagram.com/vynaroprime/" target="_blank" rel="noreferrer">Instagram</a>
              <a className="nav-link" href="https://www.linkedin.com/in/vynaroprime/" target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="nav-link" href="https://www.facebook.com/profile.php?id=61597329158899" target="_blank" rel="noreferrer" aria-label="Vynaro Prime on Facebook">Facebook</a>
            </div>
            <span>Mumbai, India</span>
          </div>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 gap-px border-t border-gold/40 bg-burgundy-deep text-center text-xs font-semibold tracking-[0.16em] text-ivory uppercase md:hidden">
        <a className="bg-burgundy py-4" href="tel:+919769017399">Call</a>
        <a className="bg-burgundy py-4" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>
        <a className="bg-burgundy py-4" href="#contact">Enquire</a>
      </div>

      <AdvisorModal open={advisorOpen} onOpenChange={setAdvisorOpen} />
      {directoryType && (
        <Directory type={directoryType} searchQuery={searchQuery} searchCategory={searchCategory} listings={listings} onClose={() => closeOverlay("dir")} onViewDetails={openProperty} />
      )}
      {property && <PropertyDetail property={property} onClose={closeProperty} />}
    </main>
  );
}

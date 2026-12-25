import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatBuiltUpArea, getAmenities, getAmenityIcon, matchesBudget, type Property } from "@/lib/properties";
import { Arrow, Brand, ContactActions, Eyebrow, LeadForm, PropertyCard } from "./parts";

export function AdvisorModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="advisor-modal max-h-[92vh] max-w-lg gap-0 overflow-y-auto border-gold/40 bg-card p-7 md:p-10">
        <Eyebrow>Private Client Advisory</Eyebrow>
        <DialogTitle className="mt-5 font-serif text-4xl leading-tight font-medium">Speak with an advisor</DialogTitle>
        <DialogDescription className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
          Leave your details and our advisor will contact you with thoughtful guidance for your property search.
        </DialogDescription>
        <div className="mt-7">
          <LeadForm source="advisor-popup" propertyName="" />
        </div>
        <ContactActions className="mt-7 border border-border" />
      </DialogContent>
    </Dialog>
  );
}

const selectClass =
  "field-input cursor-pointer appearance-none bg-[right_0.1rem_center] bg-no-repeat pr-6";

export function Directory({
  type,
  searchQuery,
  searchCategory,
  listings,
  onClose,
  onViewDetails,
}: {
  type: string;
  searchQuery: string;
  searchCategory: string;
  listings: Property[];
  onClose: () => void;
  onViewDetails: (item: Property) => void;
}) {
  const initialCategory =
    type === "commercial" ? "Commercial" : type === "luxury" ? "Luxury" : type === "projects" ? "Projects" : type === "search" ? searchCategory : "Buy";
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [bhkFilter, setBhkFilter] = useState("All");
  const [budgetFilter, setBudgetFilter] = useState("All");

  useEffect(() => {
    setQuery("");
    setCategoryFilter(initialCategory);
    setBhkFilter("All");
    setBudgetFilter("All");
  }, [type, initialCategory]);

  const byCategory = (category: string) => listings.filter((item) => item.category === category);
  const categoryListings =
    categoryFilter === "Commercial" ? byCategory("commercial") : categoryFilter === "Luxury" ? byCategory("luxury") : categoryFilter === "Projects" ? byCategory("projects") : categoryFilter === "Buy" ? byCategory("buy") : listings;
  const searchTerm = searchQuery.trim().toLowerCase();
  const activeSearchMatches = categoryListings.filter((item) =>
    `${item.name} ${item.location} ${item.meta} ${item.type}`.toLowerCase().includes(searchTerm),
  );
  const directorySearchTerm = query.trim().toLowerCase();
  const filtered = categoryListings.filter((item) => {
    const hasBhk = bhkFilter === "All" || item.meta.toLowerCase().includes(bhkFilter.toLowerCase());
    return hasBhk && matchesBudget(item.price, budgetFilter);
  });
  const matchesQuery = (item: Property) => `${item.name} ${item.location}`.toLowerCase().includes(directorySearchTerm);
  const visible = directorySearchTerm ? [...filtered.filter(matchesQuery), ...filtered.filter((item) => !matchesQuery(item))] : filtered;
  const activeLabel = categoryFilter === "Commercial" ? "Commercial" : categoryFilter === "Luxury" ? "Luxury" : categoryFilter === "Projects" ? "Projects" : "Buy";
  const title =
    type === "commercial" ? "Explore commercial spaces." : type === "luxury" ? "Explore private residences." : type === "projects" ? "Explore signature projects." : type === "search" ? `${activeLabel} results for “${searchQuery || "Mumbai properties"}”.` : "Explore Mumbai homes.";
  const copy =
    type === "commercial"
      ? "Browse offices, retail frontages and workspaces positioned for long-term growth."
      : type === "luxury"
        ? "Discover rare residences selected for architecture, provenance and lifestyle fit."
        : type === "projects"
          ? "Browse new launches and landmark developments across Mumbai's high-demand neighbourhoods."
          : type === "search"
            ? `${activeSearchMatches.length} matching ${activeSearchMatches.length === 1 ? "property" : "properties"} shown first, followed by related ${activeLabel.toLowerCase()} listings you may also like.`
            : "Browse the full collection of homes currently represented by Vynaro Prime.";

  return (
    <div className="overlay-in fixed inset-0 z-40 overflow-y-auto bg-background" role="dialog" aria-modal="true" aria-label="Property directory">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="shell flex h-18 items-center justify-between py-3">
          <Brand
            onClick={(event) => {
              event.preventDefault();
              onClose();
            }}
          />
          <button type="button" className="link-line" onClick={onClose}>
            Back to home <span aria-hidden="true">×</span>
          </button>
        </div>
      </header>
      <div className="shell py-12 md:py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <Eyebrow>Property directory</Eyebrow>
            <h1 className="rise mt-5 text-4xl md:text-6xl">{title}</h1>
            <p className="mt-5 max-w-xl text-muted-foreground">{copy}</p>
          </div>
          <span className="shrink-0 border-b border-gold pb-2 text-xs font-semibold tracking-[0.2em] text-burgundy uppercase">
            {visible.length} properties
          </span>
        </div>
        <div className="directory-filters mt-10 grid gap-6 border border-border bg-card p-6 shadow-soft md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))] md:items-end">
          <form className="flex items-end gap-4" onSubmit={(event) => event.preventDefault()}>
            <input className="field-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search project name or location" aria-label="Search project name or location" />
            <button type="submit" className="btn btn-primary btn-sm shrink-0">
              Search <Arrow />
            </button>
          </form>
          <label>
            <span className="field-label">Collection</span>
            <select className={selectClass} value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option>All</option>
              <option>Buy</option>
              <option>Commercial</option>
              <option>Projects</option>
              <option>Luxury</option>
            </select>
          </label>
          <label>
            <span className="field-label">BHK</span>
            <select className={selectClass} value={bhkFilter} onChange={(event) => setBhkFilter(event.target.value)}>
              <option>All</option>
              <option>1 BHK</option>
              <option>2 BHK</option>
              <option>3 BHK</option>
              <option>4 BHK</option>
              <option>5 BHK</option>
            </select>
          </label>
          <label>
            <span className="field-label">Budget</span>
            <select className={selectClass} value={budgetFilter} onChange={(event) => setBudgetFilter(event.target.value)}>
              <option value="All">All</option>
              <option value="1-1.5">₹1 Cr – ₹1.5 Cr</option>
              <option value="1.5-2">₹1.5 Cr – ₹2 Cr</option>
              <option value="2-3">₹2 Cr – ₹3 Cr</option>
              <option value="3-4">₹3 Cr – ₹4 Cr</option>
              <option value="4-5">₹4 Cr – ₹5 Cr</option>
              <option value="5+">₹5 Cr+</option>
            </select>
          </label>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => (
            <PropertyCard item={item} key={item.name} onViewDetails={onViewDetails} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PropertyDetail({ property, onClose }: { property: Property; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = property.gallery.length;
  const amenities = getAmenities(property);

  useEffect(() => setIndex(0), [property.name]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const summary: [string, string][] = [
    ["Location", property.location],
    ["Price", property.price],
    ["Configuration", (property.meta.split("·")[0] ?? "").trim()],
    ["Built-up Area", formatBuiltUpArea(property.builtUpArea)],
    ["Furnishing", property.furnishing || "Not specified"],
    ["Parking", String(property.parking ?? "Not specified")],
    ["Floor", String(property.floor ?? "Not specified")],
    ["Possession", String(property.possessionYear ?? "Not specified")],
  ];

  return (
    <div className="overlay-in fixed inset-0 z-50 overflow-y-auto bg-background" role="dialog" aria-modal="true" aria-label={property.name}>
      <button type="button" onClick={onClose} aria-label="Close property" className="property-close fixed top-4 right-4 z-10 grid size-12 place-items-center border border-gold/50 bg-burgundy text-2xl text-ivory transition-colors duration-300 hover:bg-burgundy-deep">
        ×
      </button>
      <div
        className="on-dark relative flex min-h-[70vh] items-end overflow-hidden bg-charcoal text-ivory"
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchStartX.current === null) return;
          const distance = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
          if (Math.abs(distance) > 40) setIndex((current) => (current + (distance > 0 ? -1 : 1) + count) % count);
          touchStartX.current = null;
        }}
      >
        <img key={property.gallery[index]} src={property.gallery[index]} alt={`${property.name} view ${index + 1}`} className="img-swap absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-charcoal via-charcoal/40 to-charcoal/10" />
        <div className="shell relative grid gap-8 pt-32 pb-10 md:pb-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <Eyebrow>
              {property.type} · {property.location}
            </Eyebrow>
            <h1 className="rise mt-5 text-5xl md:text-7xl">{property.name}</h1>
            <p className="mt-4 font-serif text-3xl text-gold">{property.price}</p>
          </div>
          <div className="flex flex-col gap-4 lg:items-end">
            <div className="flex items-center gap-4 text-sm tracking-[0.2em]">
              <button type="button" className="gallery-control grid size-11 place-items-center border border-ivory/40 transition-colors duration-300 hover:border-gold hover:text-gold" onClick={() => setIndex((current) => (current - 1 + count) % count)} aria-label="Previous property image">
                ←
              </button>
              <span>
                {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              <button type="button" className="gallery-control grid size-11 place-items-center border border-ivory/40 transition-colors duration-300 hover:border-gold hover:text-gold" onClick={() => setIndex((current) => (current + 1) % count)} aria-label="Next property image">
                →
              </button>
            </div>
            <div className="flex max-w-full gap-2 overflow-x-auto pb-1" aria-label="Property image gallery">
              {property.gallery.map((image, thumbIndex) => (
                <button type="button" key={image} onClick={() => setIndex(thumbIndex)} aria-label={`Show property image ${thumbIndex + 1}`} className={`gallery-thumb h-14 w-20 shrink-0 overflow-hidden border transition-colors duration-300 ${thumbIndex === index ? "border-gold" : "border-ivory/20 opacity-70 hover:opacity-100"}`}>
                  <img src={image} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="shell grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16 lg:py-20">
        <div>
          <dl className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-4">
            {summary.map(([label, value]) => (
              <div className="bg-card p-5" key={label}>
                <dt className="field-label">{label}</dt>
                <dd className="mt-2 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-14">
            <Eyebrow>Amenities</Eyebrow>
            <div className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-2">
              {amenities.map((item, amenityIndex) => (
                <div className="flex items-center gap-4 bg-card px-5 py-4" key={item}>
                  <span className="grid size-9 shrink-0 place-items-center border border-gold/60 text-emerald" aria-hidden="true">
                    {getAmenityIcon(item)}
                  </span>
                  <span className="text-xs tracking-widest text-gold-deep">0{amenityIndex + 1}</span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {property.description?.trim() && (
            <div className="mt-14">
              <Eyebrow>{property.category === "commercial" ? "The property" : "The home"}</Eyebrow>
              <h2 className="mt-5 text-4xl md:text-5xl">{property.category === "commercial" ? "About this property" : "About this home"}</h2>
              <p className="mt-5 max-w-2xl whitespace-pre-line text-muted-foreground">{property.description.trim()}</p>
            </div>
          )}
        </div>

        <aside className="property-enquiry h-fit border border-border border-t-2 border-t-burgundy bg-card p-7 shadow-soft lg:sticky lg:top-8">
          <small className="field-label">Private Client Advisory</small>
          <h3 className="mt-3 font-serif text-3xl leading-tight font-medium">Interested in this property?</h3>
          <p className="mt-3 text-sm text-muted-foreground">
            Leave your details below and our advisor will contact you with the exact availability, pricing and documentation details.
          </p>
          <div className="mt-6">
            <LeadForm key={property.name} source="property-detail" propertyName={property.name} />
          </div>
          <ContactActions className="mt-6 border border-border" />
        </aside>
      </div>
    </div>
  );
}

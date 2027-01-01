import { Helmet } from "@/lib/source-head";
import { Link, Navigate, useParams } from "@/lib/source-navigation";
import { ArrowRight, CalendarDays, Check, ChevronRight, Globe2, ShieldCheck } from "lucide-react";
import { COUNTRY_GUIDES, findGuide, guidePath } from "@/features/midasbuy/data/countryGuides";
import { COUNTRY_DATA } from "@/features/midasbuy/utils/gameSeoConfigs";
import { getFlag } from "@/features/midasbuy/utils/countryFlags";
import { Button } from "@/features/midasbuy/components/ui/button";

const BASE = "https://www.midasbuy.com.pk";

const CountryGuidePage = () => {
  const { countryCode, slug } = useParams();
  const guide = findGuide(countryCode, slug);
  if (!guide) return <Navigate to="/blogs" replace />;

  const cc = guide.country.toLowerCase();
  const url = `${BASE}${guidePath(guide)}`;
  const store = `/midasbuy/${cc}/buy/pubgm`;
  const others = COUNTRY_GUIDES.filter((g) => g.country !== guide.country);
  const countryName = COUNTRY_DATA[guide.country]?.name ?? guide.country;
  const flag = getFlag(guide.country);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.h1,
    description: guide.metaDescription,
    inLanguage: guide.lang,
    datePublished: guide.published,
    author: { "@type": "Organization", name: "Midasbuy" },
    publisher: { "@type": "Organization", name: "Midasbuy" },
    mainEntityOfPage: url,
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Midasbuy", item: `${BASE}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE}/blogs` },
      { "@type": "ListItem", position: 3, name: guide.h1, item: url },
    ],
  };

  return (
    <div className="min-h-screen bg-blog-background text-blog-foreground">
      <Helmet htmlAttributes={{ lang: guide.lang, dir: guide.dir }}>
        <title>{guide.metaTitle}</title>
        <meta name="description" content={guide.metaDescription} />
        <meta name="keywords" content={guide.keywords.join(", ")} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={guide.metaTitle} />
        <meta property="og:description" content={guide.metaDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
      </Helmet>

      <header className="border-b border-blog-border bg-blog-surface">
        <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
          <nav dir="ltr" aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs font-semibold uppercase text-blog-muted">
            <Link to="/" className="transition-colors hover:text-blog-gold">Midasbuy</Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link to="/blogs" className="transition-colors hover:text-blog-gold">Blog</Link>
          </nav>

          <div dir={guide.dir} className="max-w-4xl">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-blog-gold">
              <span className="rounded-sm bg-blog-gold px-2.5 py-1 text-blog-gold-foreground">Midasbuy Guide</span>
              <span className="flex items-center gap-1.5 text-blog-muted" dir="ltr"><Globe2 className="h-3.5 w-3.5" /> PUBG Mobile UC</span>
            </div>
            <h1 className="text-3xl font-bold leading-snug text-blog-foreground md:text-5xl md:leading-tight">{guide.h1}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-blog-muted" dir="ltr">
              <span className="flex items-center gap-2"><span className="text-lg" aria-hidden="true">{flag}</span>{countryName}</span>
              <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" /><time dateTime={guide.published}>{guide.published}</time></span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-blog-gold" />Country guide</span>
            </div>
          </div>
        </div>
      </header>

      <main>
        <article dir={guide.dir} lang={guide.lang} className="mx-auto max-w-3xl px-4 py-10 md:px-8 md:py-14">
          <div className="space-y-5 text-base leading-8 text-blog-foreground/90 md:text-lg md:leading-9">
            {guide.intro.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          <div className="my-9 border-y border-blog-border py-5">
            <Button asChild size="lg" className="h-auto min-h-12 w-full bg-blog-gold px-6 py-3 text-base font-bold text-blog-gold-foreground hover:bg-blog-gold/90 sm:w-auto">
              <Link to={store} aria-label={`${guide.ctaText} — ${countryName}`}>
                {guide.ctaText}
                <ArrowRight className={guide.dir === "rtl" ? "rotate-180" : ""} aria-hidden="true" />
              </Link>
            </Button>
            <p className="mt-3 flex items-center gap-2 text-xs text-blog-muted">
              <ShieldCheck className="h-4 w-4 text-blog-gold" aria-hidden="true" />
              {countryName} PUBG Mobile UC store
            </p>
          </div>

          {guide.sections.map((section, index) => (
            <section key={index} className="border-b border-blog-border py-9 first:pt-2">
              <div className="mb-5 flex items-start gap-3">
                <span className="mt-2 h-6 w-1 shrink-0 rounded-full bg-blog-gold" aria-hidden="true" />
                <h2 className="text-2xl font-bold leading-snug text-blog-foreground md:text-3xl">{section.h2}</h2>
              </div>
              <div className="space-y-5 text-[15px] leading-8 text-blog-muted md:text-base md:leading-8">
                {section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
              </div>
              {section.steps && section.steps.length > 0 && (
                <ol className="mt-6 space-y-3">
                  {section.steps.map((step, stepIndex) => (
                    <li key={stepIndex} className="flex items-start gap-3 rounded-md border border-blog-border bg-blog-surface px-4 py-3 text-sm leading-7 text-blog-foreground/90">
                      <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blog-gold text-xs font-bold text-blog-gold-foreground">{stepIndex + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          ))}

          <section className="py-10">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-6 w-1 rounded-full bg-blog-gold" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-blog-foreground md:text-3xl">FAQ</h2>
            </div>
            <div className="divide-y divide-blog-border border-y border-blog-border">
              {guide.faqs.map((faq, index) => (
                <div key={index} className="py-5">
                  <h3 className="mb-2 flex items-start gap-2 font-semibold leading-7 text-blog-foreground">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-blog-gold" aria-hidden="true" />
                    <span>{faq.q}</span>
                  </h3>
                  <p className="ps-6 text-sm leading-7 text-blog-muted md:text-base">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="rounded-md border border-blog-gold/40 bg-blog-surface-raised p-5 text-center md:p-7">
            <p className="mb-4 text-sm font-semibold text-blog-foreground">{countryName} ke PUBG Mobile UC packages dekhein</p>
            <Button asChild size="lg" className="h-auto min-h-12 w-full bg-blog-gold px-6 py-3 text-base font-bold text-blog-gold-foreground hover:bg-blog-gold/90 sm:w-auto">
              <Link to={store} aria-label={`${guide.ctaText} — ${countryName}`}>
                {guide.ctaText}
                <ArrowRight className={guide.dir === "rtl" ? "rotate-180" : ""} aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </article>

        <aside dir="ltr" className="border-t border-blog-border bg-blog-surface">
          <div className="mx-auto max-w-5xl px-4 py-10 md:px-8">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase text-blog-gold">Explore by country</p>
                <h2 className="text-xl font-bold text-blog-foreground">PUBG Mobile UC guides</h2>
              </div>
              <Link to="/blogs" className="text-sm font-semibold text-blog-gold hover:underline">View all</Link>
            </div>
            <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-blog-border bg-blog-border sm:grid-cols-3 md:grid-cols-4">
              {others.map((otherGuide) => (
                <li key={otherGuide.country} className="bg-blog-surface">
                  <Link to={guidePath(otherGuide)} className="flex min-h-12 items-center gap-2 px-3 py-2 text-sm text-blog-muted transition-colors hover:bg-blog-surface-raised hover:text-blog-foreground">
                    <span aria-hidden="true">{getFlag(otherGuide.country)}</span>
                    <span>{COUNTRY_DATA[otherGuide.country]?.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default CountryGuidePage;

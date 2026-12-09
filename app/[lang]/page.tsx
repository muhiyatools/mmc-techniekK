import Link from "next/link";
import { BrandGrid } from "@/components/site/BrandGrid";
import { ReviewQuote, Stars, TrustStrip } from "@/components/site/Blocks";
import { InstagramProfile } from "@/components/site/InstagramProfile";
import { whatsappHref } from "@/components/site/nav";
import { QuoteStart } from "@/components/site/QuoteStart";
import { ServiceCards } from "@/components/site/ServiceCards";
import { Accordion } from "@/components/ui/Accordion";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { getBrands, getFaqs, getHome, getMediaByIds, getProducts, getReviews, getServices, getSettings } from "@/lib/content";
import type { Media } from "@/lib/content/types";
import { href, t, type Locale } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/ui";
import { siteNav } from "@/lib/nav";
import { MediaClaims } from "@/lib/media";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = (await params) as { lang: Locale };
  return { alternates: alternates(lang, "/") };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = (await params) as { lang: Locale };
  const d = getDict(lang);
  const [home, services, reviews, faqs, brands, products, settings] = await Promise.all([
    getHome(),
    getServices(),
    getReviews(),
    getFaqs(),
    getBrands(),
    getProducts(),
    getSettings(),
  ]);
  const nav = await siteNav(lang, services, settings);
  const claims = new MediaClaims();

  // Photos are claimed in page order so none appears twice.
  const heroMedia = await getMediaByIds(home.hero.media ?? []);
  const heroPhoto = claims.claim(heroMedia[Math.min(1, heroMedia.length - 1)]);

  const [audienceHome, audienceBusiness] = await getMediaByIds([home.audience.home_media, home.audience.business_media].filter(Boolean) as string[]);
  const homeImg = claims.claim(audienceHome);
  const businessImg = claims.claim(audienceBusiness);

  const [heroReview, ...otherReviews] = reviews;
  const homeFaqs = faqs.filter((f) => f.featured).slice(0, 5);
  const suppliers = brands.filter((b) => b.kind === "supplier" && b.show_in_strip);
  const clients = brands.filter((b) => b.kind === "client");
  const supplierWithProducts = new Set(products.flatMap((p) => p.brands.map((b) => b.slug)));
  const [line1, line2] = t(home.hero.title, lang).split("\n");

  return (
    <>
      {/* HERO */}
      <section className="relative isolate pb-14 pt-8 sm:pb-20 sm:pt-12 lg:pt-16" aria-labelledby="hero-title">
        <div className="aurora" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="wrap grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 xl:gap-20">
          <div className="flex flex-col gap-7 sm:gap-8">
            <h1 id="hero-title" className="t-display">
              <span className="mask-line" style={{ "--i": 0 } as React.CSSProperties}>
                <span>{line1}</span>
              </span>
              {line2 && (
                <span className="mask-line" style={{ "--i": 1 } as React.CSSProperties}>
                  <span className="text-gradient">{line2}</span>
                </span>
              )}
            </h1>
            <p className="t-lead fade-up max-w-[540px] 3xl:max-w-[620px]" style={{ "--d": "220ms" } as React.CSSProperties}>
              {t(home.hero.lead, lang)}
            </p>
            <div className="fade-up flex flex-wrap items-center gap-3" style={{ "--d": "300ms" } as React.CSSProperties}>
              <ButtonLink href={href(lang, "/offerte")}>{d.cta.quote}</ButtonLink>
              <a href={`tel:${nav.phone}`} className="contact-pill" aria-label={`${d.cta.call} ${nav.phoneDisplay}`}>
                <span className="contact-pill-icon">
                  <Icon name="phone" size={18} />
                </span>
                <span className="hidden pr-2.5 xs:inline">{nav.phoneDisplay}</span>
              </a>
              <a href={whatsappHref(nav, nav.whatsappText)} target="_blank" rel="noopener noreferrer" className="contact-pill" aria-label={d.cta.whatsappLong}>
                <span className="contact-pill-icon contact-pill-wa">
                  <Icon name="whatsapp" size={18} />
                </span>
                <span className="hidden pr-2.5 sm:inline">WhatsApp</span>
              </a>
            </div>
          </div>

          {heroPhoto && (
            <div className="relative lg:mb-6">
              <div className="hero-media tile organic aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-[clamp(480px,36vw,700px)]">
                <Photo media={heroPhoto} lang={lang} priority sizes="(min-width: 1024px) 45vw, 100vw" quality={80} />
              </div>
              {heroReview && (
                <figure className="mt-4 flex flex-col gap-2.5 rounded-[20px] card-soft border p-5 shadow-[var(--shadow-float)] lg:absolute lg:-bottom-6 lg:-left-6 lg:mt-0 lg:w-[min(300px,70%)] xl:-left-10 xl:w-[320px]">
                  <Stars n={heroReview.rating} lang={lang} />
                  <blockquote className="line-clamp-4 text-[15px] font-medium leading-[1.5]">“{t(heroReview.body, lang)}”</blockquote>
                  <figcaption className="text-[13px] text-graphite">
                    {heroReview.author}
                    {heroReview.place ? ` · ${heroReview.place}` : ""}
                  </figcaption>
                </figure>
              )}
            </div>
          )}
        </div>
      </section>

      {/* TRUST + BRANDS */}
      <section className="pb-[var(--section)]" aria-label={d.trust.certified}>
        <div className="wrap flex flex-col gap-9">
          <TrustStrip lang={lang} settings={settings} />
          <BrandGrid
            lang={lang}
            brands={suppliers}
            linkable={supplierWithProducts}
            label={d.home.brands}
            action={
              <Link href={href(lang, "/aanbod")} className="link-arrow">
                {d.cta.catalog}
                <Icon name="arrow" />
              </Link>
            }
          />
        </div>
      </section>

      {/* SERVICES */}
      <ServiceCards lang={lang} services={services} links={Object.fromEntries(nav.services.map((s) => [s.slug, s.href]))} />

      {/* AUDIENCE */}
      <section id="zakelijk" className="section-y" aria-labelledby="audience-title">
        <div className="wrap flex flex-col gap-10 sm:gap-12">
          <h2 id="audience-title" className="t-h2 max-w-[820px]" data-reveal>
            {t(home.audience.title, lang)}
          </h2>
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            <AudienceCard
              tone="light"
              lang={lang}
              image={homeImg}
              title={t(home.audience.home_title, lang)}
              points={t<string[]>(home.audience.home_points, lang)}
              extra={settings.certifications.join(" · ")}
              extraLabel={d.trust.certified}
              cta={<ButtonLink href={href(lang, "/offerte")}>{d.home.homeCta}</ButtonLink>}
            />
            <AudienceCard
              tone="dark"
              lang={lang}
              image={businessImg}
              title={t(home.audience.business_title, lang)}
              points={t<string[]>(home.audience.business_points, lang)}
              extra={clients.map((c) => c.name).join(" · ")}
              extraLabel={d.business.clients}
              cta={
                <ButtonLink href={href(lang, "/zakelijk")}>
                  {d.cta.businessRequest}
                </ButtonLink>
              }
            />
          </div>
        </div>
      </section>

      {/* INSTAGRAM (replaces the old project showroom) */}
      <InstagramProfile lang={lang} settings={settings} />

      {/* PROCESS */}
      <section className="band-sky section-y" aria-labelledby="process-title">
        <div className="wrap flex flex-col gap-12 sm:gap-16">
          <h2 id="process-title" className="t-h2 max-w-[820px]" data-reveal>
            {t(home.process.title, lang)}
          </h2>
          <ol className="process relative grid gap-8 pl-16 sm:grid-cols-2 sm:pl-0 lg:grid-cols-4" data-reveal>
            <span aria-hidden="true" className="process-line absolute bottom-8 left-[21px] top-2 w-[2px] bg-[linear-gradient(180deg,var(--color-signal),var(--color-tide))] lg:bg-[linear-gradient(90deg,var(--color-signal),var(--color-tide))] sm:hidden lg:bottom-auto lg:left-0 lg:right-0 lg:top-[24px] lg:block lg:h-[2px] lg:w-auto" />
            {home.process.steps.map((step, i) => {
              const last = i === home.process.steps.length - 1;
              return (
                <li key={i} className="relative flex flex-col gap-3 sm:gap-4">
                  <span
                    aria-hidden="true"
                    style={{ "--i": i } as React.CSSProperties}
                    className={`step-dot absolute -left-16 -top-1.5 grid size-11 place-items-center rounded-full sm:static sm:size-12 ${
                      last ? "bg-action text-white shadow-[var(--shadow-glow)]" : "bg-white text-[15px] font-semibold text-blue shadow-[inset_0_0_0_1.5px_var(--color-tide)]"
                    }`}
                  >
                    {last ? <Icon name="loop" size={22} /> : <span>{i + 1}</span>}
                  </span>
                  <h3 className="t-h3 text-[19px] sm:text-[21px]">{t(step.title, lang)}</h3>
                  <p className="text-[15px] leading-relaxed text-slate sm:text-[16px]">{t(step.text, lang)}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* REVIEWS */}
      {otherReviews.length > 0 && (
        <section className="band-ocean section-y" aria-labelledby="reviews-title">
          <div className="aurora aurora-ocean" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="wrap relative flex flex-col gap-10 sm:gap-12">
            <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
              <h2 id="reviews-title" className="t-h2 text-white">
                {d.home.reviewsTitle}
              </h2>
              {settings.social.google_reviews_url && (
                <a href={settings.social.google_reviews_url} target="_blank" rel="noopener noreferrer" className="link-arrow">
                  {d.home.googleReviews}
                  <Icon name="arrowUpRight" />
                </a>
              )}
            </div>
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-5">
              <ReviewQuote review={otherReviews[0]} lang={lang} size="lg" />
              <div className="flex flex-col gap-4 lg:gap-5">
                {otherReviews.slice(1, 3).map((r) => (
                  <ReviewQuote key={r.id} review={r} lang={lang} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* QUOTE */}
      <section id="offerte" className="section-y" aria-labelledby="quote-title">
        <div className="wrap">
          <div className="panel-mist relative isolate grid gap-10 overflow-hidden rounded-[24px] px-5 py-8 sm:rounded-[var(--radius-panel)] sm:p-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,560px)] xl:gap-14 xl:p-[64px] 3xl:grid-cols-[minmax(0,1fr)_minmax(0,640px)]">
            <div className="aurora" aria-hidden="true">
              <i />
              <i />
            </div>
            <div className="relative flex flex-col gap-6 sm:gap-7" data-reveal>
              <h2 id="quote-title" className="t-h2">
                {t(home.quote.title, lang)}
              </h2>
              <p className="max-w-[460px] text-[17px] leading-relaxed text-slate">{t(home.quote.lead, lang)}</p>
              <ul className="mt-2 flex max-w-[480px] flex-col gap-3">
                {[
                  { icon: "phone" as const, label: d.cta.call, value: nav.phoneDisplay, href: `tel:${nav.phone}` },
                  { icon: "whatsapp" as const, label: "WhatsApp", value: d.cta.whatsappLong, href: whatsappHref(nav, nav.whatsappText), external: true },
                  { icon: "mail" as const, label: d.cta.mail, value: nav.email, href: `mailto:${nav.email}` },
                ].map((c) => (
                  <li key={c.icon}>
                    <a
                      href={c.href}
                      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-3.5 rounded-[18px] bg-white/70 px-4 py-3 text-ink shadow-[inset_0_0_0_1px_var(--color-mist-deep)] transition-[background-color,transform] duration-[var(--dur)] ease-[var(--ease-out)] hover:-translate-y-0.5 hover:bg-white"
                    >
                      <span className="grid size-11 flex-none place-items-center rounded-full bg-mist text-blue transition-colors group-hover:bg-mist-deep">
                        <Icon name={c.icon} />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[13px] text-graphite">{c.label}</span>
                        <span className="truncate text-[17px] font-semibold">{c.value}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <QuoteStart lang={lang} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      {homeFaqs.length > 0 && (
        <section id="faq" className="pb-[var(--section)]" aria-labelledby="faq-title">
          <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div className="flex flex-col gap-5" data-reveal>
              <h2 id="faq-title" className="t-h2">
                {d.home.faqTitle}
              </h2>
              <p className="max-w-[380px] text-[17px] leading-relaxed text-slate">{d.home.faqLead}</p>
              <Link href={href(lang, "/veelgestelde-vragen")} className="link-arrow">
                {d.cta.allQuestions(faqs.length)}
                <Icon name="arrow" />
              </Link>
            </div>
            <div data-reveal>
              <Accordion
                defaultOpen={homeFaqs[0].id}
                items={homeFaqs.map((f) => ({ id: f.id, title: t(f.question, lang), content: <p>{t(f.answer, lang)}</p> }))}
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function AudienceCard({
  tone,
  lang,
  image,
  title,
  points,
  cta,
  extra,
  extraLabel,
}: {
  tone: "light" | "dark";
  lang: Locale;
  image: Media | null;
  title: string;
  points: string[];
  cta: React.ReactNode;
  extra?: string;
  extraLabel?: string;
}) {
  const dark = tone === "dark";
  return (
    <article className={`group flex flex-col overflow-hidden rounded-[22px] sm:rounded-[var(--radius-card)] ${dark ? "bg-[linear-gradient(180deg,var(--color-mist),var(--color-paper))] shadow-[inset_0_0_0_1px_var(--color-mist-deep)]" : "border border-mist-deep bg-white shadow-[0_24px_48px_-38px_rgb(30_82_122/0.5)]"}`} data-reveal>
      {image && (
        <div className="tile relative h-[220px] sm:h-[clamp(260px,20vw,400px)]">
          <Photo media={image} lang={lang} sizes="(min-width: 768px) 50vw, 100vw" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-6 p-6 sm:p-9">
        <h3 className="t-h3 text-[24px] sm:text-[26px]">{title}</h3>
        <ul className={`flex flex-col gap-3 ${"text-slate"}`}>
          {points.map((p) => (
            <li key={p} className="flex items-start gap-3 text-[16px] leading-normal">
              <Icon name="check" className={`mt-0.5 ${"text-blue"}`} />
              {p}
            </li>
          ))}
        </ul>
        {extra && (
          <div className={`mt-auto flex flex-col gap-1.5 border-t pt-5 ${dark ? "border-mist-deep" : "border-line"}`}>
            {extraLabel && <span className={`text-[13px] ${"text-graphite"}`}>{extraLabel}</span>}
            <p className={`text-[15px] font-semibold leading-relaxed text-ink`}>{extra}</p>
          </div>
        )}
        <div className={extra ? "" : "mt-auto pt-2"}>{cta}</div>
      </div>
    </article>
  );
}

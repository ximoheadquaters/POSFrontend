import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getServiceBySlug, mockServices } from "../../data/services";

function CheckIcon() {
  return (
    <svg
      className="mt-0.5 h-4 w-4 shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.4"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
    </svg>
  );
}

export default function ServicesPage() {
  const [searchParams] = useSearchParams();
  const service = getServiceBySlug(searchParams.get("service")) || mockServices[0];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [service?.slug]);

  // The route intentionally has no content until a service is chosen from the navigation menu.
  if (!service) {
    return (
      <div
        className="min-h-[calc(100vh-72px)] bg-white pt-20"
        aria-label="Services"
      />
    );
  }

  return (
    <div className="pt-20">
      <section className="overflow-hidden bg-[#17241C] px-5 py-16 text-white sm:px-6 md:py-24 lg:py-28">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C9E4CF]">
            Ximo services
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl md:text-6xl">
            {service.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/75 md:text-lg">
            {service.description}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-white/85">
            <span className="inline-flex items-center gap-2">
              <CheckIcon />
              Guided onboarding
            </span>
          </div>
        </div>
      </section>

      <section className="bg-[#F8F7F1] py-16 md:py-24">
        <div className="container-default">
          {service.features.length > 0 && (
            <>
              <h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#17241C] md:text-4xl">
                What is included
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {service.features.map((feature) => (
                  <article
                    key={feature.title}
                    className="border border-[#DCE2DC] bg-white p-6"
                  >
                    <h3 className="text-lg font-semibold text-[#17241C]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#59645C]">
                      {feature.description}
                    </p>
                  </article>
                ))}
              </div>
            </>
          )}
          <div className="mt-10 flex flex-col gap-5 border-t border-[#DCE2DC] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base text-[#39443D]">
              The price depends on what your business needs.
            </p>
            <Link
              to="/contact"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-[#164F34]"
            >
              Contact us for price
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

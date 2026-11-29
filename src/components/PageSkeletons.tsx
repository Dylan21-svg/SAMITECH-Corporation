interface SkeletonBlockProps {
  className?: string;
  dark?: boolean;
}

function Sk({ className = '', dark = false }: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={`${dark ? 'skeleton-shimmer-dark' : 'skeleton-shimmer'} ${className}`}
    />
  );
}

/**
 * 1. ServicesPage Loading Skeleton
 */
export function ServicesPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading SAMITECH services"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading SAMITECH services…</span>

      {/* Dark Hero With Bottom White Arch */}
      <section className="relative overflow-hidden bg-[#020B2B] text-white">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 lg:pt-36 pb-16 sm:pb-28 lg:pb-32">
          <div className="max-w-xl space-y-4 sm:space-y-5">
            <Sk dark className="h-6 w-32 rounded-md border border-white/10" />
            <div className="space-y-2.5">
              <Sk dark className="h-10 sm:h-12 w-4/5 rounded-xl" />
              <Sk dark className="h-10 sm:h-12 w-3/5 rounded-xl" />
            </div>
            <div className="space-y-2 pt-1">
              <Sk dark className="h-4 w-full rounded-md" />
              <Sk dark className="h-4 w-5/6 rounded-md" />
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <Sk dark className="h-11 w-44 rounded-full" />
              <Sk dark className="h-11 w-36 rounded-full border border-white/10" />
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 inset-x-0 z-10 overflow-hidden leading-none" aria-hidden="true">
          <svg viewBox="0 0 1440 110" preserveAspectRatio="none" className="w-full h-12 sm:h-20 lg:h-24 block">
            <path d="M0,108 Q720,-24 1440,108 L1440,110 L0,110 Z" fill="#FFFFFF" />
          </svg>
        </div>
      </section>

      {/* Filter Bar & 6-Card Grid */}
      <section className="pt-6 pb-16 sm:pb-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-8 sm:mb-10 flex flex-col items-center">
            <Sk className="h-4 w-36 rounded-md" />
            <Sk className="h-8 w-72 sm:w-96 rounded-xl" />
            <Sk className="h-4 w-64 rounded-md" />
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {[0, 1, 2, 3].map((i) => (
              <Sk key={i} className="h-10 w-36 rounded-xl" />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-[#F8FAFF] overflow-hidden p-5 space-y-4"
              >
                <Sk className="aspect-[16/10] w-full rounded-xl" />
                <div className="space-y-2.5">
                  <Sk className="h-3.5 w-28 rounded-md" />
                  <Sk className="h-6 w-3/4 rounded-lg" />
                  <Sk className="h-4 w-full rounded-md" />
                  <Sk className="h-4 w-5/6 rounded-md" />
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-200/70">
                  <Sk className="h-3.5 w-4/5 rounded-md" />
                  <Sk className="h-3.5 w-3/5 rounded-md" />
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <Sk className="h-9 w-32 rounded-full" />
                  <Sk className="h-4 w-20 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * 1b. ServiceDetailPage Loading Skeleton
 */
export function ServiceDetailPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading service specifications"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading service specifications…</span>

      <section className="pt-20 sm:pt-24 pb-10 bg-[#F2F6FF] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-center justify-between gap-4">
            <Sk className="h-8 w-40 rounded-lg" />
            <Sk className="h-8 w-56 rounded-lg hidden sm:block" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <Sk className="h-4 w-32 rounded-md" />
              <Sk className="h-11 w-4/5 rounded-xl" />
              <Sk className="h-4 w-full rounded-md" />
              <Sk className="h-4 w-5/6 rounded-md" />
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[0, 1, 2].map((i) => (
                  <Sk key={i} className="h-20 rounded-xl" />
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <Sk className="h-11 w-44 rounded-full" />
                <Sk className="h-11 w-36 rounded-full" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <Sk className="aspect-[4/3] w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 p-6 space-y-3">
              <Sk className="h-10 w-10 rounded-xl" />
              <Sk className="h-5 w-2/3 rounded-md" />
              <Sk className="h-4 w-full rounded-md" />
              <Sk className="h-4 w-4/5 rounded-md" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/**
 * 2. AboutPage Loading Skeleton
 */
export function AboutPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading About SAMITECH Corporation"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading About SAMITECH Corporation…</span>

      <section className="bg-white border-b border-slate-200/80 pt-20 sm:pt-24 lg:pt-28 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8">
            <div className="md:col-span-7 lg:col-span-6 space-y-5">
              <Sk className="h-4 w-48 rounded-md" />
              <div className="space-y-2">
                <Sk className="h-10 w-40 rounded-xl" />
                <Sk className="h-10 w-4/5 rounded-xl" />
                <Sk className="h-6 w-64 rounded-lg" />
              </div>
              <div className="space-y-2">
                <Sk className="h-4 w-full rounded-md" />
                <Sk className="h-4 w-5/6 rounded-md" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[0, 1, 2, 3].map((i) => (
                  <Sk key={i} className="h-20 rounded-xl" />
                ))}
              </div>
              <div className="flex gap-3 pt-1">
                <Sk className="h-11 w-40 rounded-full" />
                <Sk className="h-11 w-36 rounded-full" />
              </div>
            </div>
            <div className="md:col-span-5 lg:col-span-6">
              <Sk className="aspect-[4/3] w-full rounded-2xl" />
            </div>
          </div>

          {/* Bottom Dark KPI Bar Placeholder */}
          <div className="mt-8 rounded-2xl bg-[#070B19] p-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Sk dark className="w-11 h-11 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1">
                  <Sk dark className="h-5 w-20 rounded-md" />
                  <Sk dark className="h-3.5 w-28 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F2F6FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4 space-y-3">
            <Sk className="h-8 w-52 rounded-xl" />
            <Sk className="h-4 w-full rounded-md" />
            <Sk className="h-4 w-11/12 rounded-md" />
            <Sk className="h-4 w-4/5 rounded-md" />
          </div>
          <div className="md:col-span-4">
            <Sk className="aspect-[3/4] w-full rounded-2xl" />
          </div>
          <div className="md:col-span-4 space-y-6">
            <Sk className="h-36 w-full rounded-2xl" />
            <Sk className="h-36 w-full rounded-2xl" />
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * 3. ProductsPage Loading Skeleton
 */
export function ProductsPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading enterprise hardware catalog"
      className="bg-[#EEF3FA] text-[#07133B] overflow-x-clip"
    >
      <span className="sr-only">Loading enterprise hardware catalog…</span>

      <section className="bg-white pt-20 sm:pt-28 lg:pt-32 pb-16 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl space-y-4 sm:space-y-5">
            <Sk className="h-7 w-36 rounded-lg" />
            <div className="space-y-2.5">
              <Sk className="h-10 w-5/6 rounded-xl" />
              <Sk className="h-10 w-4/5 rounded-xl" />
              <Sk className="h-10 w-3/5 rounded-xl" />
            </div>
            <Sk className="h-4 w-4/5 rounded-md" />
            <div className="grid grid-cols-3 gap-4 pt-2 max-w-md">
              {[0, 1, 2].map((i) => (
                <Sk key={i} className="h-12 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 pb-16 space-y-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-2.5 rounded-2xl bg-white border border-[#DCE6F8]">
          {[0, 1, 2, 3].map((i) => (
            <Sk key={i} className="h-11 rounded-xl" />
          ))}
        </div>

        {/* Featured Spotlight Skeleton */}
        <div className="rounded-3xl bg-white border border-[#DCE6F8] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <Sk className="aspect-square w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <Sk className="h-4 w-36 rounded-md" />
            <Sk className="h-9 w-3/4 rounded-xl" />
            <Sk className="h-4 w-full rounded-md" />
            <Sk className="h-4 w-5/6 rounded-md" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[0, 1, 2, 3].map((i) => (
                <Sk key={i} className="h-10 rounded-xl" />
              ))}
            </div>
            <div className="pt-2 flex gap-3">
              <Sk className="h-11 w-44 rounded-full" />
              <Sk className="h-11 w-36 rounded-full" />
            </div>
          </div>
        </div>

        {/* Product Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-2xl bg-white border border-[#DCE6F8] p-5 space-y-4">
              <Sk className="aspect-[4/3] w-full rounded-xl" />
              <div className="space-y-2">
                <Sk className="h-3.5 w-28 rounded-md" />
                <Sk className="h-6 w-4/5 rounded-lg" />
                <Sk className="h-5 w-32 rounded-md" />
              </div>
              <div className="space-y-1.5 pt-1">
                <Sk className="h-3.5 w-full rounded-md" />
                <Sk className="h-3.5 w-4/5 rounded-md" />
              </div>
              <div className="pt-2 grid grid-cols-2 gap-2.5">
                <Sk className="h-10 rounded-xl" />
                <Sk className="h-10 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/**
 * 3b. ProductDetailPage Loading Skeleton
 */
export function ProductDetailPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading product specifications"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading product specifications…</span>

      <section className="pt-20 sm:pt-28 pb-14 bg-[#F8FAFF] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Sk className="h-5 w-56 rounded-md" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <Sk className="aspect-square w-full rounded-2xl" />
              <div className="grid grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <Sk key={i} className="aspect-square rounded-xl" />
                ))}
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <Sk className="h-4 w-32 rounded-md" />
              <Sk className="h-10 w-4/5 rounded-xl" />
              <Sk className="h-8 w-44 rounded-lg" />
              <div className="space-y-2">
                <Sk className="h-4 w-full rounded-md" />
                <Sk className="h-4 w-5/6 rounded-md" />
                <Sk className="h-4 w-3/4 rounded-md" />
              </div>
              <Sk className="h-28 w-full rounded-2xl" />
              <div className="flex gap-3">
                <Sk className="h-12 flex-1 rounded-full" />
                <Sk className="h-12 w-36 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * 4. ProjectsPage Loading Skeleton
 */
export function ProjectsPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading featured projects portfolio"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading featured projects portfolio…</span>

      <section className="relative overflow-hidden bg-[#020B2B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 lg:pt-36 pb-14 sm:pb-24">
          <div className="max-w-xl space-y-4 sm:space-y-5">
            <Sk dark className="h-6 w-32 rounded-md" />
            <Sk dark className="h-12 w-72 rounded-xl" />
            <div className="space-y-2">
              <Sk dark className="h-4 w-full rounded-md" />
              <Sk dark className="h-4 w-4/5 rounded-md" />
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[0, 1, 2].map((i) => (
                <Sk dark key={i} className="h-20 rounded-2xl border border-white/10" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <Sk key={i} className="h-10 w-32 rounded-xl" />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200 overflow-hidden p-4 space-y-4 bg-[#F8FAFF]">
                <Sk className="aspect-[16/10] w-full rounded-xl" />
                <div className="space-y-2">
                  <Sk className="h-3.5 w-32 rounded-md" />
                  <Sk className="h-6 w-3/4 rounded-lg" />
                  <Sk className="h-4 w-full rounded-md" />
                </div>
                <div className="pt-2 flex justify-between border-t border-slate-200/70">
                  <Sk className="h-4 w-24 rounded-md" />
                  <Sk className="h-4 w-20 rounded-md" />
                </div>
              </div>
            ))}
          </div>

          {/* Impact Charts Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
            <Sk className="h-72 rounded-2xl" />
            <Sk className="h-72 rounded-2xl" />
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * 5. ContactPage Loading Skeleton
 */
export function ContactPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading SAMITECH contact channels"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading SAMITECH contact channels…</span>

      <section className="bg-gradient-to-br from-white via-[#F4F8FF] to-[#E6F0FF] pt-24 sm:pt-32 pb-14 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Sk className="h-5 w-36 rounded-md" />
          <Sk className="h-11 w-3/4 max-w-lg rounded-xl" />
          <Sk className="h-4 w-full max-w-md rounded-md" />
          <div className="flex gap-3 pt-1">
            <Sk className="h-11 w-40 rounded-full" />
            <Sk className="h-11 w-36 rounded-full" />
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200 p-6 space-y-3">
                <Sk className="h-10 w-10 rounded-xl" />
                <Sk className="h-5 w-36 rounded-md" />
                <Sk className="h-4 w-48 rounded-md" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <Sk className="h-7 w-56 rounded-lg" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Sk className="h-12 rounded-xl" />
                <Sk className="h-12 rounded-xl" />
              </div>
              <Sk className="h-12 w-full rounded-xl" />
              <Sk className="h-32 w-full rounded-xl" />
              <Sk className="h-11 w-44 rounded-full" />
            </div>
            <div className="lg:col-span-5 space-y-4">
              <Sk className="aspect-[4/3] w-full rounded-2xl" />
              <Sk className="h-28 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * 6. CareersPage Loading Skeleton
 */
export function CareersPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading open roles and internship tracks"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading open roles and internship tracks…</span>

      <section className="bg-[#E9F1FF] pt-24 sm:pt-32 lg:pt-36 pb-14 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl space-y-4 sm:space-y-5">
            <Sk className="h-6 w-32 rounded-md" />
            <div className="space-y-2.5">
              <Sk className="h-11 w-4/5 rounded-xl" />
              <Sk className="h-11 w-3/5 rounded-xl" />
            </div>
            <Sk className="h-4 w-full rounded-md" />
            <Sk className="h-4 w-4/5 rounded-md" />
            <div className="flex gap-3 pt-2">
              <Sk className="h-11 w-44 rounded-full" />
              <Sk className="h-11 w-40 rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200 p-5 space-y-3">
                <Sk className="h-10 w-10 rounded-xl" />
                <Sk className="h-5 w-3/4 rounded-md" />
                <Sk className="h-4 w-full rounded-md" />
                <Sk className="h-4 w-5/6 rounded-md" />
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <Sk className="h-8 w-56 rounded-xl" />
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <Sk className="h-6 w-64 rounded-lg" />
                  <Sk className="h-4 w-80 rounded-md" />
                </div>
                <div className="flex gap-2.5">
                  <Sk className="h-10 w-28 rounded-full" />
                  <Sk className="h-10 w-28 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * 7. TeamPage Loading Skeleton
 */
export function TeamPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading SAMITECH leadership team"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading SAMITECH leadership team…</span>

      <section className="bg-[#EBF2FF] border-b border-[#0044FF]/10 pt-24 sm:pt-32 lg:pt-36 pb-12 sm:pb-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl space-y-4 sm:space-y-5">
            <Sk className="h-4 w-64 rounded-md" />
            <div className="space-y-2.5">
              <Sk className="h-11 w-4/5 rounded-xl" />
              <Sk className="h-11 w-3/5 rounded-xl" />
            </div>
            <Sk className="h-4 w-full rounded-md" />
            <Sk className="h-4 w-5/6 rounded-md" />
            <div className="flex gap-3 pt-1">
              <Sk className="h-11 w-44 rounded-full" />
              <Sk className="h-11 w-40 rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-slate-200/80 py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Sk className="h-8 w-20 rounded-lg" />
              <Sk className="h-4 w-36 rounded-md" />
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 bg-[#F8FAFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
              <Sk className="aspect-[4/4.3] w-full rounded-xl" />
              <div className="space-y-2">
                <Sk className="h-4 w-28 rounded-md" />
                <Sk className="h-6 w-3/4 rounded-lg" />
                <Sk className="h-4 w-full rounded-md" />
                <Sk className="h-4 w-5/6 rounded-md" />
              </div>
              <Sk className="h-10 w-full rounded-full" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/**
 * 7b. TeamMemberProfilePage Loading Skeleton
 */
export function TeamMemberProfilePageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading leadership profile"
      className="bg-white text-[#07133B]"
    >
      <span className="sr-only">Loading leadership profile…</span>

      <section className="bg-gradient-to-br from-[#F2F7FF] via-[#F7FAFF] to-[#E3EEFF] border-b border-[#D5E4FF] pt-24 sm:pt-32 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4">
            <Sk className="aspect-[3/4] max-w-xs mx-auto w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <Sk className="h-4 w-44 rounded-md" />
            <Sk className="h-11 w-3/4 rounded-xl" />
            <Sk className="h-5 w-1/2 rounded-md" />
            <Sk className="h-4 w-full rounded-md" />
            <Sk className="h-4 w-5/6 rounded-md" />
            <div className="flex gap-3 pt-2">
              <Sk className="h-11 w-40 rounded-full" />
              <Sk className="h-11 w-36 rounded-full" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * 8. CommunitiesPage Loading Skeleton
 */
export function CommunitiesPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading SAMITECH developer and tech communities"
      className="bg-white text-[#07133B] overflow-x-clip"
    >
      <span className="sr-only">Loading SAMITECH communities…</span>

      <section className="bg-gradient-to-br from-[#040B29] via-[#07194E] to-[#0A256E] text-white pt-24 sm:pt-32 lg:pt-36 pb-14 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <Sk dark className="h-5 w-40 rounded-md" />
            <Sk dark className="h-12 w-4/5 rounded-xl" />
            <Sk dark className="h-12 w-3/5 rounded-xl" />
            <Sk dark className="h-4 w-full rounded-md" />
            <Sk dark className="h-4 w-4/5 rounded-md" />
            <div className="flex gap-3 pt-2">
              <Sk dark className="h-11 w-44 rounded-full" />
              <Sk dark className="h-11 w-40 rounded-full border border-white/15" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#07133B]/90 border border-white/15 p-6 space-y-4">
              <Sk dark className="h-4 w-36 rounded-md" />
              {[0, 1, 2].map((i) => (
                <Sk dark key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2].map((i) => (
              <Sk key={i} className="h-10 w-36 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl bg-[#F8FAFF] border border-[#DCE8FF] p-6 space-y-4">
                <Sk className="aspect-[16/9] w-full rounded-xl" />
                <Sk className="h-5 w-32 rounded-md" />
                <Sk className="h-6 w-3/4 rounded-lg" />
                <Sk className="h-4 w-full rounded-md" />
                <Sk className="h-4 w-5/6 rounded-md" />
                <Sk className="h-9 w-36 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

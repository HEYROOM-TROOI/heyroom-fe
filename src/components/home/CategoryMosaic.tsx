"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { countOf, type ListingFacet } from "@/lib/home/facets";
import { cn } from "@/lib/utils";

const TILES = [
  {
    kind: "room",
    type: "DORM",
    image: "/landing/type-room.webp",
    position: "object-center",
    className: "min-h-80 lg:col-span-7 lg:row-span-2 lg:min-h-[34rem]",
  },
  {
    kind: "studio",
    type: "MINI_APARTMENT",
    image: "/landing/type-studio.webp",
    position: "object-[center_40%]",
    className: "min-h-64 lg:col-span-5",
  },
  {
    kind: "house",
    type: "HOUSE",
    image: "/landing/type-house.webp",
    position: "object-[center_35%]",
    className: "min-h-64 lg:col-span-5",
  },
] as const;

export function CategoryMosaic({ facets }: { facets: ListingFacet[] }) {
  const t = useTranslations("public.homeCategories");
  const reduced = useReducedMotion();

  return (
    <section
      id="danh-muc"
      aria-labelledby="home-categories-heading"
      className="scroll-mt-40 bg-white"
    >
      <div className="mx-auto max-w-7xl px-5 pt-4 pb-16 sm:px-8 lg:px-10 lg:pb-20">
        <h2
          id="home-categories-heading"
          className="max-w-2xl text-3xl font-semibold tracking-[-0.035em] text-balance text-slate-950 sm:text-4xl"
        >
          {t("title")}
        </h2>
        <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">{t("description")}</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2 lg:gap-5">
          {TILES.map(({ kind, type, image, position, className }, index) => {
            const count = countOf(facets, type);
            return (
              <motion.div
                key={kind}
                initial={reduced ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: index * 0.09, ease: [0.22, 1, 0.36, 1] }}
                className={cn("flex", index === 0 && "sm:col-span-2", className)}
              >
                <Link
                  href={`/find-room?kind=${kind}`}
                  className="group relative isolate flex w-full flex-col justify-end overflow-hidden rounded-3xl bg-[#0b2545] p-6 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70] sm:p-7"
                >
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes={
                      index === 0
                        ? "(min-width: 1024px) 700px, 100vw"
                        : "(min-width: 1024px) 500px, (min-width: 640px) 50vw, 100vw"
                    }
                    className={cn(
                      "-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none",
                      position,
                    )}
                  />
                  <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,30,58,0)_35%,rgba(8,30,58,0.88)_100%)]" />
                  {count > 0 && (
                    <span className="absolute top-5 left-5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#123b70]">
                      {t("openListings", { count })}
                    </span>
                  )}
                  <div className="flex items-end justify-between gap-5">
                    <div>
                      <h3
                        className={cn(
                          "font-semibold tracking-[-0.02em]",
                          index === 0 ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl",
                        )}
                      >
                        {t(`${kind}Title`)}
                      </h3>
                      <p className="mt-1.5 max-w-md text-sm leading-6 text-white/90">
                        {t(`${kind}Text`)}
                      </p>
                    </div>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-[#123b70] transition-colors duration-300 group-hover:bg-[#f6a12d] group-hover:text-[#2b1502]">
                      <ArrowUpRight
                        className="size-5 transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

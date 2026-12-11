export default function RitualSection() {
  return (
    <section
      className="relative -mt-px w-full bg-[#F7F4EE] md:-mt-20 lg:-mt-24"
      aria-labelledby="ritual-heading"
    >
      <h2 id="ritual-heading" className="sr-only">
        How to use FYBER
      </h2>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] hidden h-28 bg-gradient-to-b from-[#F6F3EC] to-transparent md:block lg:h-36"
      />
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet="/banners/how-to-use-fyber-mobile.jpg"
          width={768}
          height={1024}
        />
        <source
          media="(min-width: 768px)"
          srcSet="/banners/how-to-use-fyber-desktop.jpg"
          width={1024}
          height={576}
        />
        <img
          src="/banners/how-to-use-fyber-desktop.jpg"
          alt="How to use FYBER: add one sachet, mix in a glass of water about 200 ml, and take it once a day."
          width={1024}
          height={576}
          sizes="100vw"
          className="relative z-0 mx-auto block h-auto w-full object-contain object-center"
          decoding="async"
          draggable={false}
        />
      </picture>
    </section>
  )
}

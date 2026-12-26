import { ArrowUpRight, Star } from 'lucide-react';
import { testimonials, type Testimonial } from '@/lib/data';
import { siteConfig } from '@/lib/site-config';

function Stars({ className }: { className: string }) {
  return (
    <p className="flex gap-1">
      <span className="sr-only">5 out of 5 stars</span>
      {[0, 1, 2, 3, 4].map((star) => (
        <Star key={star} className={`fill-current ${className}`} aria-hidden="true" />
      ))}
    </p>
  );
}

function Review({ review }: { review: Testimonial }) {
  return (
    <>
      <p className="mt-5 max-w-[60ch] text-lg text-white/80">{review.excerpt}</p>
      <details className="mt-1 max-w-[65ch]">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-[#ffc94d] underline decoration-[#ffc94d]/40 underline-offset-4 hover:decoration-[#ffc94d]">
          Read the full review
        </summary>
        <p className="mb-3 mt-2 text-white/80">{review.quote}</p>
      </details>
    </>
  );
}

export default function TestimonialsSection() {
  const [first, ...rest] = testimonials;

  return (
    <section id="reviews" className="reviews section">
      <div className="shell">
        <h2 className="sr-only">Client reviews</h2>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
          <figure>
            <blockquote className="lit-quote" aria-label={first.headline}>
              {first.headline.split(' ').map((word, index) => (
                <span key={index} aria-hidden="true">
                  {word}{' '}
                </span>
              ))}
            </blockquote>
            <figcaption>
              <Review review={first} />
              <p className="text-sm text-muted">
                Upwork client. {first.job}, {first.period}
              </p>
            </figcaption>
          </figure>
          <div className="rise max-w-sm rounded-3xl bg-[#ffc94d] p-7 text-[#0b0c0f] lg:rotate-3 lg:p-9">
            <p className="text-8xl font-bold leading-none tracking-[-0.05em]">5.0</p>
            <div className="mt-3">
              <Stars className="h-6 w-6" />
            </div>
            <p className="mt-6 text-xl font-bold leading-tight">Top Rated on Upwork, with 100% Job Success</p>
          </div>
        </div>

        <div className="rail mt-16 grid gap-6 sm:grid-cols-2 lg:gap-8">
          {rest.map((review) => (
            <figure key={review.id} className="rise rounded-3xl border border-line bg-surface p-6 lg:p-9">
              <div className="text-[#ffc94d]">
                <Stars className="h-5 w-5" />
              </div>
              <blockquote className="mt-5 text-2xl font-bold md:text-3xl">
                {review.headline}
              </blockquote>
              <figcaption>
                <Review review={review} />
                <p className="text-sm text-muted">
                  Upwork client. {review.job}, {review.period}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>

        <a
          href={siteConfig.social.upwork}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-14 inline-flex min-h-13 items-center gap-2 rounded-full bg-white px-7 font-semibold text-[#0b0c0f] transition-transform hover:scale-[1.03]"
        >
          See my Upwork profile
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

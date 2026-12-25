import { ArrowUpRight, Star } from 'lucide-react';
import { testimonials, type Testimonial } from '@/lib/data';
import { siteConfig } from '@/lib/site-config';

function FullReview({ review }: { review: Testimonial }) {
  return (
    <>
      <details className="mt-4 max-w-[65ch]">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">
          Read the full review
        </summary>
        <p className="mt-2">{review.quote}</p>
      </details>
      <p className="mt-3 text-sm text-black/70">
        {review.job}
        <br />
        Upwork client, {review.period}
      </p>
    </>
  );
}

export default function TestimonialsSection() {
  const [first, ...rest] = testimonials;

  return (
    <section id="reviews" className="section bg-[#f1f2f4] text-[#0b0c0f]">
      <div className="shell">
        <h2 className="sr-only">Client reviews</h2>
        <p className="flex items-center gap-2 font-semibold">
          <Star className="h-5 w-5 fill-[#f2a900] text-[#f2a900]" aria-hidden="true" />
          5.0 on Upwork, Top Rated, 100% Job Success
        </p>

        <figure className="mt-8">
          <blockquote className="lit-quote" aria-label={first.headline}>
            {first.headline.split(' ').map((word, index) => (
              <span key={index} aria-hidden="true">
                {word}{' '}
              </span>
            ))}
          </blockquote>
          <figcaption>
            <FullReview review={first} />
          </figcaption>
        </figure>

        <div className="mt-16 grid gap-x-12 gap-y-12 sm:grid-cols-2">
          {rest.map((review) => (
            <figure key={review.id} className="rise">
              <blockquote className="text-2xl font-bold leading-tight tracking-[-0.02em] md:text-3xl">
                {review.headline}
              </blockquote>
              <figcaption>
                <FullReview review={review} />
              </figcaption>
            </figure>
          ))}
        </div>

        <a
          href={siteConfig.social.upwork}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-14 inline-flex min-h-13 items-center gap-2 rounded-full bg-[#0b0c0f] px-7 font-semibold text-white transition-transform hover:scale-[1.03]"
        >
          See my Upwork profile
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

const experienceData = [
  {
    company: 'Upwork',
    position: 'Full Stack Developer · Full Time Freelance',
    duration: 'Present',
    location: 'Remote',
    description: 'Top Rated freelancer building and shipping mobile and web apps end to end for international clients, from design and development through App Store and Google Play release.',
    technologies: ['React Native', 'Next.js', 'Node.js', 'Firebase', 'AI Integration'],
    current: true,
    badge: 'Top Rated · 100% Job Success',
    link: 'https://www.upwork.com/freelancers/~0199cc47af9a045f0f'
  },
  {
    company: 'Dzine Media',
    position: 'Full Stack Mobile App Developer',
    duration: 'Dec 2024 – Present',
    location: 'Faisalabad, Pakistan',
    description: 'Leading development of cross-platform mobile applications using React Native, implementing advanced features like real-time communication, AI integrations, and subscription-based monetization models.',
    technologies: ['React Native', 'Node.js', 'Firebase', 'AI Integration', 'Subscriptions'],
    current: true
  },
  {
    company: 'Topsol Innovative Solutions',
    position: 'React Native Developer',
    duration: 'Sep 2024 – Dec 2024',
    location: 'Faisalabad, Pakistan',
    description: 'Developed and maintained mobile applications for iOS and Android platforms, focusing on user experience optimization and performance improvements.',
    technologies: ['React Native', 'iOS', 'Android', 'Firebase', 'REST APIs'],
    current: false
  },
  {
    company: 'Sirovista',
    position: 'Frontend Developer',
    duration: 'Jan 2023 – Dec 2024',
    location: 'Lahore, Pakistan',
    description: 'Built responsive web applications using modern frontend technologies, collaborated with design teams to implement pixel-perfect UI components.',
    technologies: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Figma'],
    current: false
  }
];

export default function ExperienceSection() {
  return (
    <section id="experience" className="section shell">
      <h2 className="section-title">Experience</h2>
      <ol className="mt-8">
        {experienceData.map((job) => (
          <li
            key={job.company}
            className="grid gap-x-10 gap-y-3 border-t border-line py-6 sm:grid-cols-[1fr_1.4fr] lg:grid-cols-[1fr_1.4fr_12rem]"
          >
            <div>
              <h3 className="text-2xl font-bold leading-tight">
                {job.link ? (
                  <a
                    href={job.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                  >
                    {job.company}
                  </a>
                ) : (
                  job.company
                )}
              </h3>
              <p className="mt-1 text-muted">{job.position}</p>
              {job.badge && <p className="mt-1 text-[#ffc94d]">{job.badge}</p>}
            </div>
            <p className="max-w-[60ch] text-muted">{job.description}</p>
            <p className="whitespace-nowrap text-muted sm:col-start-2 lg:col-start-3 lg:text-right">
              {job.duration}
              <br />
              {job.location}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

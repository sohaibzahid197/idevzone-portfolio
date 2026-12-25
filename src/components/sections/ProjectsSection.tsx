import Image from 'next/image';
import StoreLinks from '@/components/StoreLinks';
import { liveAppCount, projects } from '@/lib/data';
import type { Project } from '@/types';

// MiRiver, SantaDrop and DigitalZikr already have the 3D stage above.
const onStage = ['miriver', 'santadrop', 'digitalzikr'];

function AppCard({ project, lead }: { project: Project; lead?: boolean }) {
  const [name, kind] = project.title.split(': ');
  return (
    <article className={`rise ${lead ? 'sm:col-span-2 lg:col-span-3' : ''}`}>
      <div className={`group relative overflow-hidden rounded-3xl ${lead ? 'aspect-video lg:aspect-[1.85]' : 'aspect-video'}`}>
        <Image
          src={project.image}
          alt={`${project.title} app screens`}
          fill
          sizes={lead ? '(max-width: 1320px) 100vw, 1230px' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px'}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className={`mt-5 ${lead ? 'gap-10 lg:flex lg:items-start lg:justify-between' : ''}`}>
        <div>
          <h3 className={`font-bold leading-tight ${lead ? 'text-3xl' : 'text-xl'}`}>{name}</h3>
          <p className="text-muted">{kind}</p>
          {lead && <p className="mt-3 max-w-[62ch] text-muted">{project.description}</p>}
        </div>
        <div className="mt-4 shrink-0">
          <StoreLinks project={project} tone="dark" />
        </div>
      </div>
    </article>
  );
}

export default function ProjectsSection() {
  const rest = projects.filter((project) => !onStage.includes(project.id));

  return (
    <section id="projects" className="section">
      <div className="shell">
        <h2 className="section-title">
          {liveAppCount} apps are live. <span className="text-muted">Try one on your own phone.</span>
        </h2>
        <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((project) => (
            <AppCard key={project.id} project={project} lead={project.id === 'biteset'} />
          ))}
        </div>
      </div>
    </section>
  );
}

import Image from 'next/image';
import StoreLinks from '@/components/StoreLinks';
import { projects } from '@/lib/data';
import type { Project } from '@/types';

// These already have the 3D stage above.
const onStage = ['miriver', 'santadrop', 'digitalzikr'];
const rest = projects.filter((project) => !onStage.includes(project.id));
const isLive = (project: Project) => Boolean(project.appStoreUrl || project.playStoreUrl);
const live = rest.filter(isLive);
const upcoming = rest.filter((project) => !isLive(project));
const numbers = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

const byId = (id: string) => projects.find((project) => project.id === id)!;

function Details({ project, full }: { project: Project; full?: boolean }) {
  const [name, kind] = project.title.split(': ');
  return (
    <div>
      <h3 className={`font-bold ${full ? 'text-4xl md:text-5xl' : 'text-2xl'}`}>{name}</h3>
      <p className="mt-1 opacity-75">{kind}</p>
      <p className={full ? 'mt-4 max-w-[46ch] text-lg' : 'mt-3 max-w-[52ch] text-muted'}>{project.description}</p>
      <div className="mt-5">
        <StoreLinks project={project} tone="dark" />
      </div>
    </div>
  );
}

function Poster({ project, sizes }: { project: Project; sizes: string }) {
  return (
    <div className="group relative aspect-video overflow-hidden rounded-3xl">
      <Image
        src={project.image}
        alt={`${project.title} app screens`}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}

export default function ProjectsSection() {
  const wood = byId('timberlens');
  const lead = byId('biteset');
  const others = live.filter((project) => project !== wood && project !== lead);

  return (
    <section id="projects" className="section pt-[clamp(3rem,6vw,5rem)]">
      <div className="shell">
        <h2 className="section-title">
          {numbers[live.length] ?? live.length} more you can download today.
        </h2>
      </div>

      {/* TimberLens, in its own wood brown, at a size where the screens can be read */}
      <article className="wood mt-12 overflow-hidden">
        <div className="shell grid items-center gap-12 pt-14 wide:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] wide:pt-0">
          <Details project={wood} full />
          <div className="wood-phones">
            {['timberlens-value', 'timberlens-home', 'timberlens'].map((id, index) => (
              <div key={id} className="device">
                <Image
                  src={`/apps/${id}-screen.webp`}
                  alt={['TimberLens valuing an oak sideboard', 'TimberLens home screen', 'TimberLens identifying black walnut'][index]}
                  fill
                  sizes="(max-width: 700px) 45vw, 280px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </article>

      <div className="shell mt-16">
        <article className="rise short:grid short:grid-cols-2 short:items-center short:gap-8">
          <Poster project={lead} sizes="(max-width: 1320px) 100vw, 1230px" />
          <div className="mt-7 short:mt-0">
            <Details project={lead} full />
          </div>
        </article>

        <div className="rail mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2">
          {others.map((project) => (
            <article key={project.id} className="rise">
              <Poster project={project} sizes="(max-width: 640px) 82vw, 600px" />
              <div className="mt-5">
                <Details project={project} />
              </div>
            </article>
          ))}
        </div>

        {upcoming.map((project) => (
          <article key={project.id} className="mt-16 flex items-start gap-5 border-t border-line pt-8">
            <Image src={`/apps/${project.id}-icon.webp`} alt="" width={72} height={72} className="app-icon h-18 w-18 shrink-0" />
            <div>
              <h3 className="text-2xl font-bold">{project.title.split(': ')[0]}</h3>
              <p className="mt-1 font-semibold text-[#ffc94d]">Not in the stores yet</p>
              <p className="mt-2 max-w-[62ch] text-muted">{project.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

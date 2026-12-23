import {
  ArrowUpRight,
  Briefcase,
  FolderKanban,
  Inbox,
  Layers,
  Sparkles,
  Trophy,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminError, AdminHeader, AdminLoading, Panel } from '../../components/control/ui';
import { formatDate } from '../../lib/format';
import { useOverview } from '../../lib/queries';

const STAT_ICONS = [FolderKanban, Sparkles, Wrench, Inbox];

export function OverviewView() {
  const { data, isLoading, isError, error } = useOverview();

  if (isLoading) return <AdminLoading label="Reading the dashboard" />;
  if (isError || !data) return <AdminError error={error} />;

  const stats = [
    {
      label: 'Published projects',
      value: data.counts.published_projects,
      hint: `${data.counts.projects} total`,
      to: '/control/projects',
    },
    {
      label: 'Drafts in progress',
      value: data.counts.draft_projects,
      hint: `${data.counts.featured_projects} featured`,
      to: '/control/projects',
    },
    {
      label: 'Skills tracked',
      value: data.counts.skills,
      hint: `${data.counts.experience} experience entries`,
      to: '/control/skills',
    },
    {
      label: 'Unread enquiries',
      value: data.counts.unread_messages,
      hint: `${data.counts.messages} total`,
      to: '/control/messages',
    },
  ];

  return (
    <div>
      <AdminHeader
        eyebrow="Overview"
        title={`Good to see you${data.owner.first_name ? `, ${data.owner.first_name}` : ''}.`}
        description="Everything on the public portfolio is managed from here. Numbers below come straight from the database."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = STAT_ICONS[index] ?? Layers;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="group rounded-2xl border border-line bg-white/80 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-taupe/60 hover:shadow-lux"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-sand/60 text-gold">
                  <Icon size={15} strokeWidth={1.7} aria-hidden />
                </span>
                <ArrowUpRight
                  size={13}
                  className="text-taupe transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </div>
              <p className="mt-5 font-serif text-4xl leading-none text-ink">{stat.value}</p>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/70">
                {stat.label}
              </p>
              <p className="mt-1 text-[11px] text-muted">{stat.hint}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Panel
          title="Recently edited projects"
          actions={
            <Link
              to="/control/projects"
              className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted hover:text-ink"
            >
              Manage all
            </Link>
          }
        >
          {data.recent_projects.length === 0 ? (
            <p className="text-sm text-muted">No projects yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recent_projects.map((project) => (
                <li key={project.id}>
                  <Link
                    to={`/control/projects/${project.id}`}
                    className="group flex items-center justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink group-hover:text-gold">
                        {project.name}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-muted">
                        /{project.slug} - {formatDate(project.updated_at)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] ${
                        project.published
                          ? 'border-[#cfd8c3] bg-[#f2f5ec] text-[#4f5b3c]'
                          : 'border-line bg-sand/60 text-muted'
                      }`}
                    >
                      {project.published ? 'Live' : 'Draft'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Latest enquiries"
          actions={
            <Link
              to="/control/messages"
              className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted hover:text-ink"
            >
              Inbox
            </Link>
          }
        >
          {data.recent_messages.length === 0 ? (
            <p className="text-sm text-muted">No messages yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recent_messages.map((message) => (
                <li key={message.id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium text-ink">
                      {message.subject}
                    </p>
                    {!message.is_read && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                    )}
                  </div>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {message.name} - {formatDate(message.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/control/profile', label: 'Edit profile', icon: Sparkles },
          { to: '/control/projects/new', label: 'New project', icon: FolderKanban },
          { to: '/control/experience', label: 'Experience', icon: Briefcase },
          { to: '/control/achievements', label: 'Achievements', icon: Trophy },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="flex items-center gap-3 rounded-xl border border-line bg-white/60 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition hover:border-taupe hover:bg-white"
            >
              <Icon size={14} className="text-gold" aria-hidden />
              {action.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

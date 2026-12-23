import { ArrowLeft, ExternalLink, Plus, Star } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  ChipsInput,
  DeleteButton,
  Field,
  ImageField,
  LinksEditor,
  Notice,
  OrderButtons,
  Panel,
  SaveButton,
  Toggle,
} from '../../components/control/ui';
import { ProjectVisual } from '../../components/ui/ProjectVisual';
import { api, errorMessage, fieldErrors } from '../../lib/api';
import { formatDate } from '../../lib/format';
import {
  useApiMutation,
  useCollection,
  useControlItem,
} from '../../lib/queries';
import type { LinkItem, Project, ProjectImage } from '../../lib/types';

export function ProjectsAdmin() {
  const { data: projects, isLoading, isError, error } = useCollection<Project>(
    'projects-admin',
    '/control/projects/?page_size=100',
  );
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();

  const update = useApiMutation(
    ({ id, payload }: { id: number; payload: Partial<Project> }) =>
      api.patch<Project>(`/control/projects/${id}/`, payload),
    { onSuccess: () => setNotice('Project updated.') },
  );

  const remove = useApiMutation((id: number) => api.delete(`/control/projects/${id}/`), {
    onSuccess: () => setNotice('Project deleted.'),
  });

  const reorder = useApiMutation(
    (items: { id: number; order: number }[]) =>
      Promise.all(
        items.map((item) =>
          api.patch<Project>(`/control/projects/${item.id}/`, { order: item.order }),
        ),
      ),
    { onSuccess: () => setNotice('Order updated.') },
  );

  if (isLoading) return <AdminLoading label="Loading projects" />;
  if (isError) return <AdminError error={error} />;

  const filtered = (projects ?? []).filter((project) =>
    `${project.name} ${project.category} ${project.tech.join(' ')}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  const swap = (index: number, direction: -1 | 1) => {
    if (!projects) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const updates = reordered
      .map((project, position) => ({ id: project.id, order: position }))
      .filter((item) => {
        const original = projects.find((project) => project.id === item.id);
        return original?.order !== item.order;
      });
    if (updates.length > 0) reorder.mutate(updates);
  };

  return (
    <div>
      <AdminHeader
        eyebrow="Portfolio"
        title="Projects"
        description="Create, publish, feature, reorder and edit everything shown in the work showcase."
      >
        <Link to="/control/projects/new" className="btn-primary !min-h-10 !px-5">
          <Plus size={13} aria-hidden /> New project
        </Link>
      </AdminHeader>

      {notice && (
        <div className="mt-5">
          <Notice onDismiss={() => setNotice('')}>{notice}</Notice>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          className="field-input sm:max-w-xs"
          placeholder="Search projects..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
          {filtered.length} of {projects?.length ?? 0} shown
        </p>
      </div>

      <div className="admin-panel mt-4 !p-0">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-serif text-xl text-ink">No projects found.</p>
            <p className="mt-2 text-sm text-muted">
              Try a different search, or create a new project.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {filtered.map((project) => {
              const index = (projects ?? []).findIndex((item) => item.id === project.id);
              return (
                <li
                  key={project.id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    to={`/control/projects/${project.id}`}
                    className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-line bg-sand"
                    aria-label={`Edit ${project.name}`}
                  >
                    <ProjectVisual project={project} compact />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/control/projects/${project.id}`}
                      className="font-serif text-lg leading-tight text-ink hover:text-gold"
                    >
                      {project.name}
                    </Link>
                    <p className="mt-1 truncate text-[10px] uppercase tracking-[0.14em] text-muted">
                      {project.category || 'Uncategorised'}
                      {project.tech.length > 0 && ` - ${project.tech.join(' / ')}`}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          update.mutate({
                            id: project.id,
                            payload: { published: !project.published },
                          })
                        }
                        className={`rounded-full border px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] transition ${
                          project.published
                            ? 'border-[#cfd8c3] bg-[#f2f5ec] text-[#4f5b3c]'
                            : 'border-line bg-sand/60 text-muted hover:text-ink'
                        }`}
                      >
                        {project.published ? 'Published' : 'Draft'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          update.mutate({
                            id: project.id,
                            payload: { featured: !project.featured },
                          })
                        }
                        className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] transition ${
                          project.featured
                            ? 'border-taupe bg-champagne/60 text-ink'
                            : 'border-line bg-sand/60 text-muted hover:text-ink'
                        }`}
                      >
                        <Star
                          size={9}
                          fill={project.featured ? 'currentColor' : 'none'}
                          aria-hidden
                        />
                        {project.featured ? 'Featured' : 'Feature'}
                      </button>
                      {project.completed_on && (
                        <span className="text-[9px] uppercase tracking-[0.14em] text-muted">
                          {formatDate(project.completed_on)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <OrderButtons
                      onUp={() => swap(index, -1)}
                      onDown={() => swap(index, 1)}
                      canUp={index > 0}
                      canDown={index < (projects?.length ?? 0) - 1}
                    />
                    <Link
                      to={`/control/projects/${project.id}`}
                      className="btn-ghost !min-h-8 !px-3 !text-[9px]"
                    >
                      Edit
                    </Link>
                    <DeleteButton
                      onConfirm={() => remove.mutate(project.id)}
                      pending={remove.isPending}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

interface ProjectForm {
  name: string;
  slug: string;
  short_description: string;
  description: string;
  category: string;
  tech: string[];
  live_url: string;
  github_url: string;
  extra_links: LinkItem[];
  featured: boolean;
  published: boolean;
  order: number;
  completed_on: string;
}

const EMPTY_PROJECT: ProjectForm = {
  name: '',
  slug: '',
  short_description: '',
  description: '',
  category: '',
  tech: [],
  live_url: '',
  github_url: '',
  extra_links: [],
  featured: false,
  published: false,
  order: 0,
  completed_on: '',
};

function toForm(project: Project): ProjectForm {
  return {
    name: project.name,
    slug: project.slug,
    short_description: project.short_description,
    description: project.description,
    category: project.category,
    tech: project.tech,
    live_url: project.live_url,
    github_url: project.github_url,
    extra_links: project.extra_links,
    featured: project.featured,
    published: project.published,
    order: project.order,
    completed_on: project.completed_on ?? '',
  };
}

export function ProjectEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();
  const projectQuery = useControlItem<Project>(
    'project-editor',
    `/control/projects/${id}/`,
    !isNew,
  );

  const [form, setForm] = useState<ProjectForm>(EMPTY_PROJECT);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryCaption, setGalleryCaption] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (projectQuery.data) setForm(toForm(projectQuery.data));
  }, [projectQuery.data]);

  const gallery = useCollection<ProjectImage>(
    `project-gallery-${id}`,
    `/control/project-images/?project=${id}`,
    !isNew,
  );

  const set = <K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = useApiMutation(
    async (values: ProjectForm) => {
      const body = {
        ...values,
        completed_on: values.completed_on || null,
      };
      const saved = isNew
        ? await api.post<Project>('/control/projects/', body)
        : await api.patch<Project>(`/control/projects/${id}/`, body);

      if (coverFile) {
        const data = new FormData();
        data.append('cover_image', coverFile);
        await api.upload<Project>(`/control/projects/${saved.id}/`, data, 'PATCH');
      }
      return saved;
    },
    {
      onSuccess: (saved) => {
        setCoverFile(null);
        setNotice({ tone: 'success', text: 'Project saved.' });
        if (isNew) navigate(`/control/projects/${saved.id}`);
      },
    },
  );

  const addGalleryImage = useApiMutation(async () => {
    if (!galleryFile || !id) return;
    const data = new FormData();
    data.append('project', id);
    data.append('image', galleryFile);
    data.append('caption', galleryCaption);
    data.append('order', String(gallery.data?.length ?? 0));
    await api.upload<ProjectImage>('/control/project-images/', data);
    setGalleryFile(null);
    setGalleryCaption('');
  });

  const removeGalleryImage = useApiMutation((imageId: number) =>
    api.delete(`/control/project-images/${imageId}/`),
  );

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});
    setNotice(null);
    try {
      await save.mutateAsync(form);
    } catch (error) {
      setErrors(fieldErrors(error));
      setNotice({ tone: 'error', text: errorMessage(error) });
    }
  };

  if (!isNew && projectQuery.isLoading) {
    return <AdminLoading label="Opening project" />;
  }
  if (!isNew && projectQuery.isError) {
    return (
      <div>
        <AdminError error={projectQuery.error} />
        <Link to="/control/projects" className="btn-ghost mt-6">
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <Link
        to="/control/projects"
        className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted hover:text-ink"
      >
        <ArrowLeft size={12} aria-hidden /> All projects
      </Link>

      <AdminHeader
        eyebrow={isNew ? 'New entry' : 'Editing'}
        title={isNew ? 'New project' : form.name || 'Untitled project'}
        description="Content saves to the database immediately. Drafts stay private until published."
      >
        <SaveButton pending={save.isPending} />
      </AdminHeader>

      {notice && (
        <div className="mt-5">
          <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
            {notice.text}
          </Notice>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
        <div className="space-y-6">
          <Panel title="Essentials">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Project name" htmlFor="project-name" error={errors.name}>
                <input
                  id="project-name"
                  className="field-input"
                  value={form.name}
                  onChange={(event) => set('name', event.target.value)}
                  required
                />
              </Field>
              <Field
                label="Slug"
                htmlFor="project-slug"
                hint="Leave empty to generate from the name."
                error={errors.slug}
              >
                <input
                  id="project-slug"
                  className="field-input"
                  value={form.slug}
                  onChange={(event) => set('slug', event.target.value)}
                  placeholder="auto-generated"
                />
              </Field>
              <Field label="Category" htmlFor="project-category" error={errors.category}>
                <input
                  id="project-category"
                  className="field-input"
                  value={form.category}
                  onChange={(event) => set('category', event.target.value)}
                  placeholder="Web, AI, Product..."
                />
              </Field>
              <Field
                label="Completion date"
                htmlFor="project-date"
                error={errors.completed_on}
              >
                <input
                  id="project-date"
                  type="date"
                  className="field-input"
                  value={form.completed_on}
                  onChange={(event) => set('completed_on', event.target.value)}
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field
                label="Short description"
                htmlFor="project-short"
                hint="One or two lines used on cards and previews."
                error={errors.short_description}
              >
                <input
                  id="project-short"
                  className="field-input"
                  maxLength={320}
                  value={form.short_description}
                  onChange={(event) => set('short_description', event.target.value)}
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field
                label="Detailed description"
                htmlFor="project-description"
                hint="Separate paragraphs with a blank line."
                error={errors.description}
              >
                <textarea
                  id="project-description"
                  className="field-textarea min-h-48"
                  value={form.description}
                  onChange={(event) => set('description', event.target.value)}
                />
              </Field>
            </div>
          </Panel>

          <Panel title="Cover image">
            <ImageField
              label="Project cover"
              current={projectQuery.data?.cover_image}
              onFile={setCoverFile}
              hint="JPG, PNG, WebP, AVIF or GIF. Recommended 1600x1000."
            />
          </Panel>

          {!isNew && (
            <Panel
              title="Gallery"
              description="Additional images shown on the project detail page."
            >
              {gallery.data && gallery.data.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {gallery.data.map((image) => (
                    <figure
                      key={image.id}
                      className="overflow-hidden rounded-xl border border-line bg-white"
                    >
                      <img
                        src={image.image}
                        alt={image.caption || 'Project gallery image'}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <figcaption className="flex items-center justify-between gap-2 px-2 py-2">
                        <span className="truncate text-[9px] uppercase tracking-[0.12em] text-muted">
                          {image.caption || 'No caption'}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeGalleryImage.mutate(image.id)}
                          className="text-[9px] uppercase tracking-[0.12em] text-[#8a4b3a] hover:underline"
                        >
                          Remove
                        </button>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No gallery images yet.</p>
              )}

              <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label className="field-label" htmlFor="gallery-file">
                    Add image
                  </label>
                  <input
                    id="gallery-file"
                    type="file"
                    accept="image/*"
                    className="field-input !py-2 text-xs"
                    onChange={(event) => setGalleryFile(event.target.files?.[0] ?? null)}
                  />
                </div>
                <div className="flex-1">
                  <label className="field-label" htmlFor="gallery-caption">
                    Caption
                  </label>
                  <input
                    id="gallery-caption"
                    className="field-input"
                    value={galleryCaption}
                    onChange={(event) => setGalleryCaption(event.target.value)}
                  />
                </div>
                <button
                  type="button"
                  disabled={!galleryFile || addGalleryImage.isPending}
                  onClick={() => addGalleryImage.mutate()}
                  className="btn-ghost !min-h-11 !px-4 !text-[10px] disabled:opacity-40"
                >
                  {addGalleryImage.isPending ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Visibility">
            <div className="space-y-5">
              <Toggle
                label="Published"
                checked={form.published}
                onChange={(value) => set('published', value)}
                hint="Public visitors can only see published projects."
              />
              <Toggle
                label="Featured"
                checked={form.featured}
                onChange={(value) => set('featured', value)}
                hint="Featured projects lead the showcase."
              />
              <Field label="Display order" htmlFor="project-order" error={errors.order}>
                <input
                  id="project-order"
                  type="number"
                  min={0}
                  className="field-input"
                  value={form.order}
                  onChange={(event) => set('order', Number(event.target.value))}
                />
              </Field>
            </div>
          </Panel>

          <Panel title="Stack">
            <ChipsInput
              label="Technologies"
              value={form.tech}
              onChange={(value) => set('tech', value)}
            />
          </Panel>

          <Panel title="Links">
            <div className="space-y-5">
              <Field label="Live URL" htmlFor="project-live" error={errors.live_url}>
                <input
                  id="project-live"
                  type="url"
                  className="field-input"
                  value={form.live_url}
                  onChange={(event) => set('live_url', event.target.value)}
                  placeholder="https://"
                />
              </Field>
              <Field label="GitHub URL" htmlFor="project-github" error={errors.github_url}>
                <input
                  id="project-github"
                  type="url"
                  className="field-input"
                  value={form.github_url}
                  onChange={(event) => set('github_url', event.target.value)}
                  placeholder="https://"
                />
              </Field>
              <LinksEditor
                label="Additional links"
                value={form.extra_links}
                onChange={(value) => set('extra_links', value)}
              />
              {!isNew && form.slug && (
                <Link
                  to={`/work/${form.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-ink"
                >
                  Preview public page <ExternalLink size={11} aria-hidden />
                </Link>
              )}
            </div>
          </Panel>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <SaveButton pending={save.isPending} />
            {!isNew && (
              <DeleteInline
                onConfirm={async () => {
                  await api.delete(`/control/projects/${id}/`);
                  navigate('/control/projects');
                }}
              />
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

function DeleteInline({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const [armed, setArmed] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        if (!armed) {
          setArmed(true);
          window.setTimeout(() => setArmed(false), 4000);
          return;
        }
        setPending(true);
        try {
          await onConfirm();
        } finally {
          setPending(false);
        }
      }}
      className={`rounded-full border px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] transition ${
        armed
          ? 'border-[#b98b78] bg-[#f7ece7] text-[#8a4b3a]'
          : 'border-line text-muted hover:border-[#d8b7a9] hover:text-[#8a4b3a]'
      }`}
    >
      {pending ? 'Deleting...' : armed ? 'Confirm delete' : 'Delete project'}
    </button>
  );
}

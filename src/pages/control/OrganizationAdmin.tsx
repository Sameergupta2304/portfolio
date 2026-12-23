import { useEffect, useState, type FormEvent } from 'react';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  Field,
  ImageField,
  LinksEditor,
  Notice,
  Panel,
  SaveButton,
} from '../../components/control/ui';
import { api, errorMessage, fieldErrors } from '../../lib/api';
import { useApiMutation, useCollection, useControlItem } from '../../lib/queries';
import type { LinkItem, Organization, OrganizationImage, Project } from '../../lib/types';

interface OrganizationForm {
  name: string;
  role: string;
  website: string;
  description: string;
  activities: string;
  socials: LinkItem[];
  project_ids: number[];
}

const EMPTY: OrganizationForm = {
  name: '',
  role: '',
  website: '',
  description: '',
  activities: '',
  socials: [],
  project_ids: [],
};

export function OrganizationAdmin() {
  const query = useControlItem<Organization>(
    'organization-admin',
    '/control/organization/',
  );
  const images = useCollection<OrganizationImage>(
    'organization-images',
    '/control/organization-images/',
  );
  const projects = useCollection<Project>(
    'organization-projects',
    '/control/projects/?page_size=100',
  );

  const [form, setForm] = useState<OrganizationForm>(EMPTY);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageCaption, setImageCaption] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!query.data) return;
    setForm({
      name: query.data.name,
      role: query.data.role,
      website: query.data.website,
      description: query.data.description,
      activities: query.data.activities,
      socials: query.data.socials ?? [],
      project_ids: (query.data.projects ?? []).map((project) => project.id),
    });
  }, [query.data]);

  const set = <K extends keyof OrganizationForm>(
    key: K,
    value: OrganizationForm[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const save = useApiMutation(
    async (values: OrganizationForm) => {
      const saved = await api.patch<Organization>('/control/organization/', values);
      if (logoFile) {
        const data = new FormData();
        data.append('logo', logoFile);
        await api.upload<Organization>('/control/organization/', data, 'PATCH');
      }
      return saved;
    },
    {
      onSuccess: () => {
        setLogoFile(null);
        setNotice({ tone: 'success', text: 'Organisation saved.' });
      },
    },
  );

  const addImage = useApiMutation(async () => {
    if (!imageFile) return;
    const data = new FormData();
    data.append('organization', '1');
    data.append('image', imageFile);
    data.append('caption', imageCaption);
    data.append('order', String(images.data?.length ?? 0));
    await api.upload<OrganizationImage>('/control/organization-images/', data);
    setImageFile(null);
    setImageCaption('');
  });

  const removeImage = useApiMutation((imageId: number) =>
    api.delete(`/control/organization-images/${imageId}/`),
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

  if (query.isLoading) return <AdminLoading label="Loading organisation" />;
  if (query.isError) return <AdminError error={query.error} />;

  return (
    <form onSubmit={onSubmit}>
      <AdminHeader
        eyebrow="Identity"
        title="Organisation"
        description="Shown as a dedicated section on the public site once a name or description is saved."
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
          <Panel title="Details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Organisation name" htmlFor="org-name" error={errors.name}>
                <input
                  id="org-name"
                  className="field-input"
                  value={form.name}
                  onChange={(event) => set('name', event.target.value)}
                />
              </Field>
              <Field label="Your role" htmlFor="org-role" error={errors.role}>
                <input
                  id="org-role"
                  className="field-input"
                  value={form.role}
                  onChange={(event) => set('role', event.target.value)}
                />
              </Field>
              <Field
                label="Website"
                htmlFor="org-website"
                error={errors.website}
                className="sm:col-span-2"
              >
                <input
                  id="org-website"
                  type="url"
                  className="field-input"
                  value={form.website}
                  onChange={(event) => set('website', event.target.value)}
                  placeholder="https://"
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field
                label="Description"
                htmlFor="org-description"
                error={errors.description}
              >
                <textarea
                  id="org-description"
                  className="field-textarea"
                  value={form.description}
                  onChange={(event) => set('description', event.target.value)}
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field
                label="Activities"
                htmlFor="org-activities"
                hint="What you do there - projects, responsibilities, focus areas."
                error={errors.activities}
              >
                <textarea
                  id="org-activities"
                  className="field-textarea"
                  value={form.activities}
                  onChange={(event) => set('activities', event.target.value)}
                />
              </Field>
            </div>

            <div className="mt-5">
              <LinksEditor
                label="Social links"
                value={form.socials}
                onChange={(value) => set('socials', value)}
              />
            </div>
          </Panel>

          <Panel
            title="Linked projects"
            description="Public organisation section only shows published projects."
          >
            {projects.data && projects.data.length > 0 ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {projects.data.map((project) => {
                  const checked = form.project_ids.includes(project.id);
                  return (
                    <li key={project.id}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white/70 px-3 py-2.5 text-sm transition hover:border-taupe/60">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            set(
                              'project_ids',
                              checked
                                ? form.project_ids.filter((id) => id !== project.id)
                                : [...form.project_ids, project.id],
                            )
                          }
                          className="h-4 w-4 accent-[#9C896A]"
                        />
                        <span className="min-w-0 flex-1 truncate">{project.name}</span>
                        <span
                          className={`text-[8px] uppercase tracking-[0.12em] ${
                            project.published ? 'text-[#4f5b3c]' : 'text-muted'
                          }`}
                        >
                          {project.published ? 'Live' : 'Draft'}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted">No projects to link yet.</p>
            )}
          </Panel>

          <Panel title="Gallery">
            {images.data && images.data.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-3">
                {images.data.map((image) => (
                  <figure
                    key={image.id}
                    className="overflow-hidden rounded-xl border border-line bg-white"
                  >
                    <img
                      src={image.image}
                      alt={image.caption || 'Organisation image'}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <figcaption className="flex items-center justify-between gap-2 px-2 py-2">
                      <span className="truncate text-[9px] uppercase tracking-[0.12em] text-muted">
                        {image.caption || 'No caption'}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeImage.mutate(image.id)}
                        className="text-[9px] uppercase tracking-[0.12em] text-[#8a4b3a] hover:underline"
                      >
                        Remove
                      </button>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No images yet.</p>
            )}

            <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="field-label" htmlFor="org-image">
                  Add image
                </label>
                <input
                  id="org-image"
                  type="file"
                  accept="image/*"
                  className="field-input !py-2 text-xs"
                  onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                />
              </div>
              <div className="flex-1">
                <label className="field-label" htmlFor="org-caption">
                  Caption
                </label>
                <input
                  id="org-caption"
                  className="field-input"
                  value={imageCaption}
                  onChange={(event) => setImageCaption(event.target.value)}
                />
              </div>
              <button
                type="button"
                disabled={!imageFile || addImage.isPending}
                onClick={() => addImage.mutate()}
                className="btn-ghost !min-h-11 !px-4 !text-[10px] disabled:opacity-40"
              >
                {addImage.isPending ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Logo">
            <ImageField
              label="Organisation logo"
              current={query.data?.logo}
              onFile={setLogoFile}
              hint="Square or wide logo works best."
            />
          </Panel>
          <div className="admin-panel bg-sand/50">
            <p className="font-serif text-lg text-ink">Empty by design</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              If no name or description is saved, the organisation section is hidden from
              the public site rather than showing invented details.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}

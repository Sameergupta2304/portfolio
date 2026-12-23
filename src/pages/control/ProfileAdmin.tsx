import { useEffect, useState, type FormEvent } from 'react';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  ChipsInput,
  Field,
  ImageField,
  Notice,
  Panel,
  SaveButton,
} from '../../components/control/ui';
import { api, errorMessage, fieldErrors } from '../../lib/api';
import { useApiMutation, useControlItem } from '../../lib/queries';
import type { Profile } from '../../lib/types';

interface ProfileForm {
  name: string;
  positioning: string;
  roles: string[];
  intro: string;
  about_heading: string;
  about_text: string;
  philosophy: string;
  education: string;
  photo_alt: string;
}

const EMPTY: ProfileForm = {
  name: '',
  positioning: '',
  roles: [],
  intro: '',
  about_heading: '',
  about_text: '',
  philosophy: '',
  education: '',
  photo_alt: '',
};

export function ProfileAdmin() {
  const query = useControlItem<Profile>('profile-admin', '/control/profile/');
  const [form, setForm] = useState<ProfileForm>(EMPTY);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!query.data) return;
    setForm({
      name: query.data.name,
      positioning: query.data.positioning,
      roles: query.data.roles ?? [],
      intro: query.data.intro,
      about_heading: query.data.about_heading,
      about_text: query.data.about_text,
      philosophy: query.data.philosophy,
      education: query.data.education,
      photo_alt: query.data.photo_alt,
    });
  }, [query.data]);

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = useApiMutation(
    async (values: ProfileForm) => {
      const saved = await api.patch<Profile>('/control/profile/', values);
      if (photoFile) {
        const data = new FormData();
        data.append('photo', photoFile);
        await api.upload<Profile>('/control/profile/', data, 'PATCH');
      }
      if (resumeFile) {
        const data = new FormData();
        data.append('resume', resumeFile);
        await api.upload<Profile>('/control/profile/', data, 'PATCH');
      }
      return saved;
    },
    {
      onSuccess: () => {
        setPhotoFile(null);
        setResumeFile(null);
        setNotice({ tone: 'success', text: 'Profile saved.' });
      },
    },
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

  if (query.isLoading) return <AdminLoading label="Loading profile" />;
  if (query.isError) return <AdminError error={query.error} />;

  return (
    <form onSubmit={onSubmit}>
      <AdminHeader
        eyebrow="Identity"
        title="Profile"
        description="The name, introduction and story used across the hero and about sections."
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
          <Panel title="Identity">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" htmlFor="profile-name" error={errors.name}>
                <input
                  id="profile-name"
                  className="field-input"
                  value={form.name}
                  onChange={(event) => set('name', event.target.value)}
                  required
                />
              </Field>
              <Field
                label="Positioning line"
                htmlFor="profile-positioning"
                error={errors.positioning}
              >
                <input
                  id="profile-positioning"
                  className="field-input"
                  value={form.positioning}
                  onChange={(event) => set('positioning', event.target.value)}
                />
              </Field>
              <Field
                label="Education"
                htmlFor="profile-education"
                error={errors.education}
              >
                <input
                  id="profile-education"
                  className="field-input"
                  value={form.education}
                  onChange={(event) => set('education', event.target.value)}
                />
              </Field>
              <Field label="Photo alt text" htmlFor="profile-alt" error={errors.photo_alt}>
                <input
                  id="profile-alt"
                  className="field-input"
                  value={form.photo_alt}
                  onChange={(event) => set('photo_alt', event.target.value)}
                />
              </Field>
            </div>

            <div className="mt-5">
              <ChipsInput
                label="Rotating hero roles"
                value={form.roles}
                onChange={(value) => set('roles', value)}
                placeholder="Add a role and press Enter"
              />
            </div>

            <div className="mt-5">
              <Field
                label="Hero introduction"
                htmlFor="profile-intro"
                hint="Two or three lines, shown beside your portrait."
                error={errors.intro}
              >
                <textarea
                  id="profile-intro"
                  className="field-textarea"
                  value={form.intro}
                  onChange={(event) => set('intro', event.target.value)}
                />
              </Field>
            </div>
          </Panel>

          <Panel title="About">
            <Field
              label="About heading"
              htmlFor="profile-about-heading"
              error={errors.about_heading}
            >
              <input
                id="profile-about-heading"
                className="field-input"
                value={form.about_heading}
                onChange={(event) => set('about_heading', event.target.value)}
              />
            </Field>
            <div className="mt-5">
              <Field
                label="About text"
                htmlFor="profile-about-text"
                hint="Separate paragraphs with a blank line."
                error={errors.about_text}
              >
                <textarea
                  id="profile-about-text"
                  className="field-textarea min-h-48"
                  value={form.about_text}
                  onChange={(event) => set('about_text', event.target.value)}
                />
              </Field>
            </div>
            <div className="mt-5">
              <Field
                label="Philosophy quote"
                htmlFor="profile-philosophy"
                error={errors.philosophy}
              >
                <textarea
                  id="profile-philosophy"
                  className="field-textarea min-h-24"
                  value={form.philosophy}
                  onChange={(event) => set('philosophy', event.target.value)}
                />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Portrait">
            <ImageField
              label="Professional photograph"
              current={query.data?.photo}
              onFile={setPhotoFile}
              hint="Portrait orientation (4:5) works best. Displayed on the left of the hero."
            />
          </Panel>

          <Panel title="Resume">
            {query.data?.resume && (
              <a
                href={query.data.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-4 inline-flex text-[10px] font-semibold uppercase tracking-[0.14em] text-muted underline underline-offset-4 hover:text-ink"
              >
                Current resume
              </a>
            )}
            <label className="field-label" htmlFor="profile-resume">
              Upload resume
            </label>
            <input
              id="profile-resume"
              type="file"
              accept=".pdf,.doc,.docx"
              className="field-input !py-2 text-xs"
              onChange={(event) => setResumeFile(event.target.files?.[0] ?? null)}
            />
          </Panel>

          <div className="admin-panel bg-sand/50">
            <p className="font-serif text-lg text-ink">A note on the portrait</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              No professional photograph exists in the repository yet, so the public hero
              shows an elegant monogram plate. Upload the real portrait here and it will
              replace the placeholder everywhere.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}

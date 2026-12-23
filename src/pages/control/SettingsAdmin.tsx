import { useEffect, useState, type FormEvent } from 'react';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  Field,
  ImageField,
  Notice,
  Panel,
  SaveButton,
} from '../../components/control/ui';
import { api, errorMessage, fieldErrors } from '../../lib/api';
import { useApiMutation, useControlItem } from '../../lib/queries';
import type { SiteSettings } from '../../lib/types';

interface SettingsForm {
  site_title: string;
  meta_description: string;
  contact_email: string;
  location: string;
  canonical_url: string;
  footer_note: string;
  availability: string;
}

const EMPTY: SettingsForm = {
  site_title: '',
  meta_description: '',
  contact_email: '',
  location: '',
  canonical_url: '',
  footer_note: '',
  availability: '',
};

export function SettingsAdmin() {
  const query = useControlItem<SiteSettings>('settings-admin', '/control/settings/');
  const [form, setForm] = useState<SettingsForm>(EMPTY);
  const [ogFile, setOgFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!query.data) return;
    setForm({
      site_title: query.data.site_title,
      meta_description: query.data.meta_description,
      contact_email: query.data.contact_email,
      location: query.data.location,
      canonical_url: query.data.canonical_url,
      footer_note: query.data.footer_note,
      availability: query.data.availability,
    });
  }, [query.data]);

  const set = <K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = useApiMutation(
    async (values: SettingsForm) => {
      const saved = await api.patch<SiteSettings>('/control/settings/', values);
      if (ogFile) {
        const data = new FormData();
        data.append('og_image', ogFile);
        await api.upload<SiteSettings>('/control/settings/', data, 'PATCH');
      }
      return saved;
    },
    {
      onSuccess: () => {
        setOgFile(null);
        setNotice({ tone: 'success', text: 'Settings saved.' });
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

  if (query.isLoading) return <AdminLoading label="Loading settings" />;
  if (query.isError) return <AdminError error={query.error} />;

  return (
    <form onSubmit={onSubmit}>
      <AdminHeader
        eyebrow="Site"
        title="Settings"
        description="Metadata, contact details and the small pieces of copy used around the site."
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
          <Panel title="SEO">
            <Field label="Site title" htmlFor="settings-title" error={errors.site_title}>
              <input
                id="settings-title"
                className="field-input"
                value={form.site_title}
                onChange={(event) => set('site_title', event.target.value)}
              />
            </Field>
            <div className="mt-5">
              <Field
                label="Meta description"
                htmlFor="settings-description"
                error={errors.meta_description}
              >
                <textarea
                  id="settings-description"
                  className="field-textarea min-h-24"
                  value={form.meta_description}
                  onChange={(event) => set('meta_description', event.target.value)}
                />
              </Field>
            </div>
            <div className="mt-5">
              <Field
                label="Canonical URL"
                htmlFor="settings-canonical"
                hint="The public address of the deployed site."
                error={errors.canonical_url}
              >
                <input
                  id="settings-canonical"
                  type="url"
                  className="field-input"
                  value={form.canonical_url}
                  placeholder="https://"
                  onChange={(event) => set('canonical_url', event.target.value)}
                />
              </Field>
            </div>
          </Panel>

          <Panel title="Contact & presence">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Contact email"
                htmlFor="settings-email"
                error={errors.contact_email}
              >
                <input
                  id="settings-email"
                  type="email"
                  className="field-input"
                  value={form.contact_email}
                  onChange={(event) => set('contact_email', event.target.value)}
                />
              </Field>
              <Field label="Location" htmlFor="settings-location" error={errors.location}>
                <input
                  id="settings-location"
                  className="field-input"
                  value={form.location}
                  onChange={(event) => set('location', event.target.value)}
                  placeholder="Optional"
                />
              </Field>
            </div>
            <div className="mt-5">
              <Field
                label="Availability line"
                htmlFor="settings-availability"
                error={errors.availability}
              >
                <input
                  id="settings-availability"
                  className="field-input"
                  value={form.availability}
                  onChange={(event) => set('availability', event.target.value)}
                />
              </Field>
            </div>
            <div className="mt-5">
              <Field label="Footer note" htmlFor="settings-footer" error={errors.footer_note}>
                <input
                  id="settings-footer"
                  className="field-input"
                  value={form.footer_note}
                  onChange={(event) => set('footer_note', event.target.value)}
                />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Social preview">
            <ImageField
              label="Open Graph image"
              current={query.data?.og_image}
              onFile={setOgFile}
              hint="1200x630 recommended. Used when the site is shared."
            />
          </Panel>
          <div className="admin-panel bg-sand/50">
            <p className="font-serif text-lg text-ink">Private by default</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              The dashboard at <code>/control</code> is excluded from search engines and
              never exposes write access without an owner session.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}

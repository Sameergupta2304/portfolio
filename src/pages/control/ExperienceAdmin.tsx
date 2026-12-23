import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  DeleteButton,
  Field,
  Notice,
  OrderButtons,
  Panel,
  SaveButton,
  Toggle,
} from '../../components/control/ui';
import { api, errorMessage } from '../../lib/api';
import { useApiMutation, useCollection } from '../../lib/queries';
import type { Experience } from '../../lib/types';

export function ExperienceAdmin() {
  const { data, isLoading, isError, error } = useCollection<Experience>(
    'experience-admin',
    '/control/experience/',
  );
  const [draft, setDraft] = useState({ position: '', organization: '' });
  const [notice, setNotice] = useState('');

  const create = useApiMutation(
    () =>
      api.post<Experience>('/control/experience/', {
        ...draft,
        order: data?.length ?? 0,
      }),
    {
      onSuccess: () => {
        setDraft({ position: '', organization: '' });
        setNotice('Experience entry added.');
      },
    },
  );

  if (isLoading) return <AdminLoading label="Loading experience" />;
  if (isError) return <AdminError error={error} />;

  return (
    <div>
      <AdminHeader
        eyebrow="Portfolio"
        title="Experience"
        description="An editorial timeline of roles, internships and positions. The section stays hidden on the public site while the list is empty."
      />

      {notice && (
        <div className="mt-5">
          <Notice onDismiss={() => setNotice('')}>{notice}</Notice>
        </div>
      )}

      <Panel className="mt-6" title="Add an entry">
        <form
          className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.position.trim() && draft.organization.trim()) create.mutate();
          }}
        >
          <Field label="Position" htmlFor="exp-position">
            <input
              id="exp-position"
              className="field-input"
              value={draft.position}
              onChange={(event) =>
                setDraft((current) => ({ ...current, position: event.target.value }))
              }
            />
          </Field>
          <Field label="Organisation" htmlFor="exp-organization">
            <input
              id="exp-organization"
              className="field-input"
              value={draft.organization}
              onChange={(event) =>
                setDraft((current) => ({ ...current, organization: event.target.value }))
              }
            />
          </Field>
          <button
            type="submit"
            disabled={
              !draft.position.trim() || !draft.organization.trim() || create.isPending
            }
            className="btn-primary !min-h-11 self-end !px-5 disabled:opacity-50"
          >
            <Plus size={13} aria-hidden /> Add
          </button>
        </form>
        {create.isError && (
          <p className="mt-2 text-[11px] text-[#8a4b3a]">{errorMessage(create.error)}</p>
        )}
      </Panel>

      <div className="mt-6 space-y-5">
        {data?.length === 0 && (
          <p className="text-sm text-muted">No experience entries yet.</p>
        )}
        {data?.map((item, index) => (
          <ExperienceCard
            key={item.id}
            item={item}
            canUp={index > 0}
            canDown={index < (data?.length ?? 0) - 1}
            allItems={data ?? []}
          />
        ))}
      </div>
    </div>
  );
}

function ExperienceCard({
  item,
  allItems,
  canUp,
  canDown,
}: {
  item: Experience;
  allItems: Experience[];
  canUp: boolean;
  canDown: boolean;
}) {
  const [form, setForm] = useState({
    position: item.position,
    organization: item.organization,
    description: item.description,
    start_date: item.start_date ?? '',
    end_date: item.end_date ?? '',
    is_current: item.is_current,
    link: item.link,
  });

  useEffect(() => {
    setForm({
      position: item.position,
      organization: item.organization,
      description: item.description,
      start_date: item.start_date ?? '',
      end_date: item.end_date ?? '',
      is_current: item.is_current,
      link: item.link,
    });
  }, [item]);

  const save = useApiMutation(() =>
    api.patch<Experience>(`/control/experience/${item.id}/`, {
      ...form,
      start_date: form.start_date || null,
      end_date: form.is_current ? null : form.end_date || null,
    }),
  );

  const remove = useApiMutation(() => api.delete(`/control/experience/${item.id}/`));

  const reorder = useApiMutation(
    (items: { id: number; order: number }[]) =>
      Promise.all(
        items.map((entry) =>
          api.patch<Experience>(`/control/experience/${entry.id}/`, {
            order: entry.order,
          }),
        ),
      ),
  );

  const move = (direction: -1 | 1) => {
    const index = allItems.findIndex((entry) => entry.id === item.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= allItems.length) return;
    const reordered = [...allItems];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    reorder.mutate(
      reordered
        .map((entry, position) => ({ id: entry.id, order: position }))
        .filter((entry) => {
          const original = allItems.find((candidate) => candidate.id === entry.id);
          return original?.order !== entry.order;
        }),
    );
  };

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="admin-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <OrderButtons
            onUp={() => move(-1)}
            onDown={() => move(1)}
            canUp={canUp}
            canDown={canDown}
          />
          <p className="font-serif text-lg text-ink">{form.position || 'Untitled role'}</p>
        </div>
        <div className="flex items-center gap-2">
          <SaveButton pending={save.isPending} />
          <DeleteButton onConfirm={() => remove.mutate()} pending={remove.isPending} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Position" htmlFor={`exp-position-${item.id}`}>
          <input
            id={`exp-position-${item.id}`}
            className="field-input"
            value={form.position}
            onChange={(event) => set('position', event.target.value)}
          />
        </Field>
        <Field label="Organisation" htmlFor={`exp-org-${item.id}`}>
          <input
            id={`exp-org-${item.id}`}
            className="field-input"
            value={form.organization}
            onChange={(event) => set('organization', event.target.value)}
          />
        </Field>
        <Field label="Start date" htmlFor={`exp-start-${item.id}`}>
          <input
            id={`exp-start-${item.id}`}
            type="date"
            className="field-input"
            value={form.start_date}
            onChange={(event) => set('start_date', event.target.value)}
          />
        </Field>
        <Field label="End date" htmlFor={`exp-end-${item.id}`}>
          <input
            id={`exp-end-${item.id}`}
            type="date"
            className="field-input"
            value={form.end_date}
            disabled={form.is_current}
            onChange={(event) => set('end_date', event.target.value)}
          />
        </Field>
        <Field label="Link" htmlFor={`exp-link-${item.id}`}>
          <input
            id={`exp-link-${item.id}`}
            type="url"
            className="field-input"
            value={form.link}
            placeholder="https://"
            onChange={(event) => set('link', event.target.value)}
          />
        </Field>
        <div className="flex items-end pb-3">
          <Toggle
            label="Current role"
            checked={form.is_current}
            onChange={(value) => set('is_current', value)}
          />
        </div>
      </div>

      <div className="mt-4">
        <Field label="Description" htmlFor={`exp-description-${item.id}`}>
          <textarea
            id={`exp-description-${item.id}`}
            className="field-textarea"
            value={form.description}
            onChange={(event) => set('description', event.target.value)}
          />
        </Field>
      </div>
      {save.isError && (
        <p className="mt-2 text-[11px] text-[#8a4b3a]">{errorMessage(save.error)}</p>
      )}
    </div>
  );
}

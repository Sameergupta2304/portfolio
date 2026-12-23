import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  DeleteButton,
  Field,
  ImageField,
  Notice,
  OrderButtons,
  Panel,
  SaveButton,
} from '../../components/control/ui';
import { api, errorMessage } from '../../lib/api';
import { useApiMutation, useCollection } from '../../lib/queries';
import type { Achievement } from '../../lib/types';

export function AchievementsAdmin() {
  const { data, isLoading, isError, error } = useCollection<Achievement>(
    'achievements-admin',
    '/control/achievements/',
  );
  const [title, setTitle] = useState('');
  const [notice, setNotice] = useState('');

  const create = useApiMutation(
    () =>
      api.post<Achievement>('/control/achievements/', {
        title: title.trim(),
        order: data?.length ?? 0,
      }),
    {
      onSuccess: () => {
        setTitle('');
        setNotice('Achievement added.');
      },
    },
  );

  if (isLoading) return <AdminLoading label="Loading achievements" />;
  if (isError) return <AdminError error={error} />;

  return (
    <div>
      <AdminHeader
        eyebrow="Portfolio"
        title="Achievements"
        description="Milestones, recognition and notable moments. The section stays hidden while the list is empty."
      />

      {notice && (
        <div className="mt-5">
          <Notice onDismiss={() => setNotice('')}>{notice}</Notice>
        </div>
      )}

      <Panel className="mt-6" title="Add an achievement">
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (title.trim()) create.mutate();
          }}
        >
          <input
            className="field-input"
            placeholder="Achievement title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <button
            type="submit"
            disabled={!title.trim() || create.isPending}
            className="btn-primary !min-h-11 shrink-0 !px-5 disabled:opacity-50"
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
          <p className="text-sm text-muted">No achievements yet.</p>
        )}
        {data?.map((item, index) => (
          <AchievementCard
            key={item.id}
            item={item}
            allItems={data ?? []}
            canUp={index > 0}
            canDown={index < (data?.length ?? 0) - 1}
          />
        ))}
      </div>
    </div>
  );
}

function AchievementCard({
  item,
  allItems,
  canUp,
  canDown,
}: {
  item: Achievement;
  allItems: Achievement[];
  canUp: boolean;
  canDown: boolean;
}) {
  const [form, setForm] = useState({
    title: item.title,
    description: item.description,
    category: item.category,
    date: item.date ?? '',
    reference_url: item.reference_url,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    setForm({
      title: item.title,
      description: item.description,
      category: item.category,
      date: item.date ?? '',
      reference_url: item.reference_url,
    });
  }, [item]);

  const save = useApiMutation(async () => {
    const saved = await api.patch<Achievement>(`/control/achievements/${item.id}/`, {
      ...form,
      date: form.date || null,
    });
    if (imageFile) {
      const data = new FormData();
      data.append('image', imageFile);
      await api.upload<Achievement>(`/control/achievements/${item.id}/`, data, 'PATCH');
    }
    return saved;
  });

  const remove = useApiMutation(() => api.delete(`/control/achievements/${item.id}/`));

  const reorder = useApiMutation(
    (items: { id: number; order: number }[]) =>
      Promise.all(
        items.map((entry) =>
          api.patch<Achievement>(`/control/achievements/${entry.id}/`, {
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
          <p className="font-serif text-lg text-ink">{form.title || 'Untitled'}</p>
        </div>
        <div className="flex items-center gap-2">
          <SaveButton pending={save.isPending} />
          <DeleteButton onConfirm={() => remove.mutate()} pending={remove.isPending} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Title" htmlFor={`ach-title-${item.id}`}>
          <input
            id={`ach-title-${item.id}`}
            className="field-input"
            value={form.title}
            onChange={(event) => set('title', event.target.value)}
          />
        </Field>
        <Field label="Category" htmlFor={`ach-category-${item.id}`}>
          <input
            id={`ach-category-${item.id}`}
            className="field-input"
            value={form.category}
            onChange={(event) => set('category', event.target.value)}
          />
        </Field>
        <Field label="Date" htmlFor={`ach-date-${item.id}`}>
          <input
            id={`ach-date-${item.id}`}
            type="date"
            className="field-input"
            value={form.date}
            onChange={(event) => set('date', event.target.value)}
          />
        </Field>
        <Field label="Reference URL" htmlFor={`ach-url-${item.id}`}>
          <input
            id={`ach-url-${item.id}`}
            type="url"
            className="field-input"
            value={form.reference_url}
            placeholder="https://"
            onChange={(event) => set('reference_url', event.target.value)}
          />
        </Field>
        <Field
          label="Description"
          htmlFor={`ach-description-${item.id}`}
          className="sm:col-span-2"
        >
          <textarea
            id={`ach-description-${item.id}`}
            className="field-textarea"
            value={form.description}
            onChange={(event) => set('description', event.target.value)}
          />
        </Field>
        <div className="sm:col-span-2">
          <ImageField
            label="Image"
            current={item.image}
            onFile={setImageFile}
            hint="Optional - shown on the achievement card."
          />
        </div>
      </div>
      {save.isError && (
        <p className="mt-2 text-[11px] text-[#8a4b3a]">{errorMessage(save.error)}</p>
      )}
    </div>
  );
}

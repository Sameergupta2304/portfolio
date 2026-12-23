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
import type { Interest } from '../../lib/types';

export function InterestsAdmin() {
  const { data, isLoading, isError, error } = useCollection<Interest>(
    'interests-admin',
    '/control/interests/',
  );
  const [title, setTitle] = useState('');
  const [notice, setNotice] = useState('');

  const create = useApiMutation(
    () =>
      api.post<Interest>('/control/interests/', {
        title: title.trim(),
        order: data?.length ?? 0,
      }),
    {
      onSuccess: () => {
        setTitle('');
        setNotice('Interest added.');
      },
    },
  );

  if (isLoading) return <AdminLoading label="Loading interests" />;
  if (isError) return <AdminError error={error} />;

  return (
    <div>
      <AdminHeader
        eyebrow="Portfolio"
        title="Beyond code"
        description="Chess, art, reading, entrepreneurship - whatever keeps you curious. The section is hidden while empty."
      />

      {notice && (
        <div className="mt-5">
          <Notice onDismiss={() => setNotice('')}>{notice}</Notice>
        </div>
      )}

      <Panel className="mt-6" title="Add an interest">
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (title.trim()) create.mutate();
          }}
        >
          <input
            className="field-input"
            placeholder="e.g. Chess"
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

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {data?.length === 0 && <p className="text-sm text-muted">No interests yet.</p>}
        {data?.map((item, index) => (
          <InterestCard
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

function InterestCard({
  item,
  allItems,
  canUp,
  canDown,
}: {
  item: Interest;
  allItems: Interest[];
  canUp: boolean;
  canDown: boolean;
}) {
  const [form, setForm] = useState({
    title: item.title,
    description: item.description,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    setForm({ title: item.title, description: item.description });
  }, [item]);

  const save = useApiMutation(async () => {
    const saved = await api.patch<Interest>(`/control/interests/${item.id}/`, form);
    if (imageFile) {
      const data = new FormData();
      data.append('image', imageFile);
      await api.upload<Interest>(`/control/interests/${item.id}/`, data, 'PATCH');
    }
    return saved;
  });

  const remove = useApiMutation(() => api.delete(`/control/interests/${item.id}/`));

  const reorder = useApiMutation(
    (items: { id: number; order: number }[]) =>
      Promise.all(
        items.map((entry) =>
          api.patch<Interest>(`/control/interests/${entry.id}/`, { order: entry.order }),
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

  return (
    <div className="admin-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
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

      <div className="mt-4 space-y-4">
        <Field label="Title" htmlFor={`interest-title-${item.id}`}>
          <input
            id={`interest-title-${item.id}`}
            className="field-input"
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          />
        </Field>
        <Field label="Description" htmlFor={`interest-description-${item.id}`}>
          <textarea
            id={`interest-description-${item.id}`}
            className="field-textarea min-h-20"
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({ ...current, description: event.target.value }))
            }
          />
        </Field>
        <ImageField label="Image" current={item.image} onFile={setImageFile} />
      </div>
      {save.isError && (
        <p className="mt-2 text-[11px] text-[#8a4b3a]">{errorMessage(save.error)}</p>
      )}
    </div>
  );
}

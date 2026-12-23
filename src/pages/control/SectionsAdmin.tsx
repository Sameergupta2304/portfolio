import { useEffect, useState } from 'react';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  Notice,
  OrderButtons,
  SaveButton,
  Toggle,
} from '../../components/control/ui';
import { api } from '../../lib/api';
import { useApiMutation, useCollection } from '../../lib/queries';
import type { SiteSection } from '../../lib/types';

export function SectionsAdmin() {
  const { data, isLoading, isError, error } = useCollection<SiteSection>(
    'sections-admin',
    '/control/sections/',
  );
  const [notice, setNotice] = useState('');

  if (isLoading) return <AdminLoading label="Loading sections" />;
  if (isError) return <AdminError error={error} />;

  return (
    <div>
      <AdminHeader
        eyebrow="Identity"
        title="Sections"
        description="Copy and visibility for each part of the public page. Hidden sections disappear from the site navigation and layout."
      />

      {notice && (
        <div className="mt-5">
          <Notice onDismiss={() => setNotice('')}>{notice}</Notice>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {data?.map((section, index) => (
          <SectionRow
            key={section.id}
            item={section}
            allItems={data ?? []}
            canUp={index > 0}
            canDown={index < (data?.length ?? 0) - 1}
            onSaved={() => setNotice(`"${section.key}" saved.`)}
          />
        ))}
      </div>
    </div>
  );
}

function SectionRow({
  item,
  allItems,
  canUp,
  canDown,
  onSaved,
}: {
  item: SiteSection;
  allItems: SiteSection[];
  canUp: boolean;
  canDown: boolean;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    eyebrow: item.eyebrow,
    title: item.title,
    description: item.description,
    visible: item.visible,
  });
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setForm({
      eyebrow: item.eyebrow,
      title: item.title,
      description: item.description,
      visible: item.visible,
    });
  }, [item]);

  const save = useApiMutation(
    () => api.patch<SiteSection>(`/control/sections/${item.id}/`, form),
    { onSuccess: onSaved },
  );

  const reorder = useApiMutation(
    (items: { id: number; order: number }[]) =>
      Promise.all(
        items.map((entry) =>
          api.patch<SiteSection>(`/control/sections/${entry.id}/`, { order: entry.order }),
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <OrderButtons
            onUp={() => move(-1)}
            onDown={() => move(1)}
            canUp={canUp}
            canDown={canDown}
          />
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="text-left"
          >
            <span className="font-serif text-lg text-ink">
              {item.title || item.key}
            </span>
            <span className="ml-3 text-[9px] uppercase tracking-[0.16em] text-muted">
              /{item.key}
            </span>
          </button>
          <span
            className={`rounded-full border px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] ${
              form.visible
                ? 'border-[#cfd8c3] bg-[#f2f5ec] text-[#4f5b3c]'
                : 'border-line bg-sand/60 text-muted'
            }`}
          >
            {form.visible ? 'Visible' : 'Hidden'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Toggle
            label=""
            ariaLabel="Section visible"
            checked={form.visible}
            onChange={(value) => setForm((current) => ({ ...current, visible: value }))}
          />
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="text-[9px] uppercase tracking-[0.14em] text-muted hover:text-ink"
          >
            {expanded ? 'Collapse' : 'Edit copy'}
          </button>
          <SaveButton pending={save.isPending} />
        </div>
      </div>

      {expanded && (
        <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor={`section-eyebrow-${item.id}`}>
              Eyebrow
            </label>
            <input
              id={`section-eyebrow-${item.id}`}
              className="field-input"
              value={form.eyebrow}
              onChange={(event) =>
                setForm((current) => ({ ...current, eyebrow: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="field-label" htmlFor={`section-title-${item.id}`}>
              Title
            </label>
            <input
              id={`section-title-${item.id}`}
              className="field-input"
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor={`section-description-${item.id}`}>
              Description
            </label>
            <textarea
              id={`section-description-${item.id}`}
              className="field-textarea min-h-20"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}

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
import type { SocialLink } from '../../lib/types';

export function SocialLinksAdmin() {
  const { data, isLoading, isError, error } = useCollection<SocialLink>(
    'social-links-admin',
    '/control/social-links/',
  );
  const [draft, setDraft] = useState({ platform: '', label: '', url: '' });
  const [notice, setNotice] = useState('');

  const create = useApiMutation(
    () =>
      api.post<SocialLink>('/control/social-links/', {
        ...draft,
        order: data?.length ?? 0,
      }),
    {
      onSuccess: () => {
        setDraft({ platform: '', label: '', url: '' });
        setNotice('Social link added.');
      },
    },
  );

  if (isLoading) return <AdminLoading label="Loading social links" />;
  if (isError) return <AdminError error={error} />;

  return (
    <div>
      <AdminHeader
        eyebrow="Identity"
        title="Social links"
        description="Shown in the hero, footer, mobile menu and contact section. Hidden links stay private."
      />

      {notice && (
        <div className="mt-5">
          <Notice onDismiss={() => setNotice('')}>{notice}</Notice>
        </div>
      )}

      <Panel className="mt-6" title="Add a link">
        <form
          className="grid gap-3 sm:grid-cols-[0.8fr_0.8fr_1.4fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.platform.trim() && draft.url.trim()) create.mutate();
          }}
        >
          <Field label="Platform" htmlFor="social-platform">
            <input
              id="social-platform"
              className="field-input"
              placeholder="github"
              value={draft.platform}
              onChange={(event) =>
                setDraft((current) => ({ ...current, platform: event.target.value }))
              }
            />
          </Field>
          <Field label="Label" htmlFor="social-label">
            <input
              id="social-label"
              className="field-input"
              placeholder="GitHub"
              value={draft.label}
              onChange={(event) =>
                setDraft((current) => ({ ...current, label: event.target.value }))
              }
            />
          </Field>
          <Field label="URL" htmlFor="social-url">
            <input
              id="social-url"
              type="url"
              className="field-input"
              placeholder="https://"
              value={draft.url}
              onChange={(event) =>
                setDraft((current) => ({ ...current, url: event.target.value }))
              }
            />
          </Field>
          <button
            type="submit"
            disabled={!draft.platform.trim() || !draft.url.trim() || create.isPending}
            className="btn-primary !min-h-11 self-end !px-5 disabled:opacity-50"
          >
            <Plus size={13} aria-hidden /> Add
          </button>
        </form>
        {create.isError && (
          <p className="mt-2 text-[11px] text-[#8a4b3a]">{errorMessage(create.error)}</p>
        )}
      </Panel>

      <div className="admin-panel mt-6 divide-y divide-line !p-0">
        {data?.length === 0 && (
          <p className="p-6 text-sm text-muted">No social links yet.</p>
        )}
        {data?.map((item, index) => (
          <SocialRow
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

function SocialRow({
  item,
  allItems,
  canUp,
  canDown,
}: {
  item: SocialLink;
  allItems: SocialLink[];
  canUp: boolean;
  canDown: boolean;
}) {
  const [form, setForm] = useState({
    platform: item.platform,
    label: item.label,
    url: item.url,
    visible: item.visible,
  });

  useEffect(() => {
    setForm({
      platform: item.platform,
      label: item.label,
      url: item.url,
      visible: item.visible,
    });
  }, [item]);

  const save = useApiMutation(() =>
    api.patch<SocialLink>(`/control/social-links/${item.id}/`, form),
  );
  const remove = useApiMutation(() => api.delete(`/control/social-links/${item.id}/`));
  const reorder = useApiMutation(
    (items: { id: number; order: number }[]) =>
      Promise.all(
        items.map((entry) =>
          api.patch<SocialLink>(`/control/social-links/${entry.id}/`, {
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

  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
      <OrderButtons
        onUp={() => move(-1)}
        onDown={() => move(1)}
        canUp={canUp}
        canDown={canDown}
      />
      <div className="grid flex-1 gap-3 sm:grid-cols-[0.8fr_0.8fr_1.4fr_auto]">
        <div>
          <label className="field-label" htmlFor={`social-platform-${item.id}`}>
            Platform
          </label>
          <input
            id={`social-platform-${item.id}`}
            className="field-input !py-2"
            value={form.platform}
            onChange={(event) =>
              setForm((current) => ({ ...current, platform: event.target.value }))
            }
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`social-label-${item.id}`}>
            Label
          </label>
          <input
            id={`social-label-${item.id}`}
            className="field-input !py-2"
            value={form.label}
            onChange={(event) =>
              setForm((current) => ({ ...current, label: event.target.value }))
            }
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`social-url-${item.id}`}>
            URL
          </label>
          <input
            id={`social-url-${item.id}`}
            className="field-input !py-2"
            value={form.url}
            onChange={(event) =>
              setForm((current) => ({ ...current, url: event.target.value }))
            }
          />
        </div>
        <div className="flex items-center gap-2 pb-1">
          <Toggle
            label="Visible"
            checked={form.visible}
            onChange={(value) => setForm((current) => ({ ...current, visible: value }))}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <SaveButton pending={save.isPending} />
        <DeleteButton onConfirm={() => remove.mutate()} pending={remove.isPending} />
      </div>
    </div>
  );
}

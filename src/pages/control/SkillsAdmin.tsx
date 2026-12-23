import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  DeleteButton,
  Notice,
  OrderButtons,
  Panel,
} from '../../components/control/ui';
import { api, errorMessage } from '../../lib/api';
import { useApiMutation, useCollection } from '../../lib/queries';
import type { Skill, SkillCategory } from '../../lib/types';

export function SkillsAdmin() {
  const { data: categories, isLoading, isError, error } = useCollection<SkillCategory>(
    'skills-admin',
    '/control/skill-categories/',
  );
  const [newCategory, setNewCategory] = useState('');
  const [notice, setNotice] = useState('');

  const createCategory = useApiMutation(
    (name: string) =>
      api.post<SkillCategory>('/control/skill-categories/', {
        name,
        order: categories?.length ?? 0,
      }),
    {
      onSuccess: () => {
        setNewCategory('');
        setNotice('Category added.');
      },
    },
  );

  const reorderCategories = useApiMutation(
    (items: { id: number; order: number }[]) =>
      Promise.all(
        items.map((item) =>
          api.patch<SkillCategory>(
            `/control/skill-categories/${item.id}/`,
            { order: item.order },
          ),
        ),
      ),
  );

  const moveCategory = (index: number, direction: -1 | 1) => {
    if (!categories) return;
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    reorderCategories.mutate(
      reordered
        .map((category, position) => ({ id: category.id, order: position }))
        .filter((item) => {
          const original = categories.find((category) => category.id === item.id);
          return original?.order !== item.order;
        }),
    );
  };

  if (isLoading) return <AdminLoading label="Loading skills" />;
  if (isError) return <AdminError error={error} />;

  return (
    <div>
      <AdminHeader
        eyebrow="Portfolio"
        title="Skills"
        description="Categorised toolkit shown on the public site. No percentage bars - just honest groupings."
      />

      {notice && (
        <div className="mt-5">
          <Notice onDismiss={() => setNotice('')}>{notice}</Notice>
        </div>
      )}

      <Panel className="mt-6" title="Add a category">
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (newCategory.trim()) createCategory.mutate(newCategory.trim());
          }}
        >
          <input
            className="field-input"
            placeholder="e.g. AI / ML"
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
          />
          <button
            type="submit"
            disabled={!newCategory.trim() || createCategory.isPending}
            className="btn-primary !min-h-11 shrink-0 !px-5 disabled:opacity-50"
          >
            <Plus size={13} aria-hidden /> Add category
          </button>
        </form>
      </Panel>

      <div className="mt-6 space-y-5">
        {categories?.length === 0 && (
          <p className="text-sm text-muted">No skill categories yet.</p>
        )}
        {categories?.map((category, index) => (
          <CategoryCard
            key={`${category.id}-${category.name}`}
            category={category}
            canUp={index > 0}
            canDown={index < (categories?.length ?? 0) - 1}
            onUp={() => moveCategory(index, -1)}
            onDown={() => moveCategory(index, 1)}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryCard({
  category,
  canUp,
  canDown,
  onUp,
  onDown,
}: {
  category: SkillCategory;
  canUp: boolean;
  canDown: boolean;
  onUp: () => void;
  onDown: () => void;
}) {
  const [name, setName] = useState(category.name);
  const [skillDraft, setSkillDraft] = useState('');

  useEffect(() => setName(category.name), [category.name]);

  const updateCategory = useApiMutation((value: string) =>
    api.patch<SkillCategory>(`/control/skill-categories/${category.id}/`, { name: value }),
  );
  const deleteCategory = useApiMutation(() =>
    api.delete(`/control/skill-categories/${category.id}/`),
  );
  const createSkill = useApiMutation((skillName: string) =>
    api.post<Skill>('/control/skills/', {
      category: category.id,
      name: skillName,
      order: category.skills.length,
    }),
  );
  const updateSkill = useApiMutation(
    ({ id, payload }: { id: number; payload: Partial<Skill> }) =>
      api.patch<Skill>(`/control/skills/${id}/`, payload),
  );
  const deleteSkill = useApiMutation((id: number) => api.delete(`/control/skills/${id}/`));

  const moveSkill = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= category.skills.length) return;
    const reordered = [...category.skills];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    reordered.forEach((skill, position) => {
      if (skill.order !== position) {
        updateSkill.mutate({ id: skill.id, payload: { order: position } });
      }
    });
  };

  return (
    <div className="admin-panel">
      <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-2">
          <OrderButtons onUp={onUp} onDown={onDown} canUp={canUp} canDown={canDown} />
          <span className="text-[9px] uppercase tracking-[0.16em] text-muted">
            {category.skills.length} skills
          </span>
        </div>
        <input
          className="field-input !py-2 sm:max-w-xs"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-label="Category name"
        />
        <button
          type="button"
          onClick={() => updateCategory.mutate(name)}
          disabled={name === category.name || !name.trim() || updateCategory.isPending}
          className="btn-ghost !min-h-9 !px-4 !text-[9px] disabled:opacity-40"
        >
          Save name
        </button>
        <div className="ml-auto">
          <DeleteButton
            onConfirm={() => deleteCategory.mutate()}
            pending={deleteCategory.isPending}
            label="Delete category"
          />
        </div>
      </div>

      <ul className="mt-3 divide-y divide-line/70">
        {category.skills.map((skill, index) => (
          <li key={skill.id} className="flex items-center gap-3 py-2">
            <span className="w-5 text-[9px] text-muted">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="flex-1 text-sm text-ink">{skill.name}</span>
            <OrderButtons
              onUp={() => moveSkill(index, -1)}
              onDown={() => moveSkill(index, 1)}
              canUp={index > 0}
              canDown={index < category.skills.length - 1}
            />
            <button
              type="button"
              onClick={() => deleteSkill.mutate(skill.id)}
              className="px-2 text-[9px] uppercase tracking-[0.12em] text-muted transition hover:text-[#8a4b3a]"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <form
        className="mt-3 flex gap-2 border-t border-line pt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (skillDraft.trim()) {
            createSkill.mutate(skillDraft.trim());
            setSkillDraft('');
          }
        }}
      >
        <input
          className="field-input !py-2"
          placeholder="Add a skill..."
          value={skillDraft}
          onChange={(event) => setSkillDraft(event.target.value)}
        />
        <button
          type="submit"
          disabled={!skillDraft.trim() || createSkill.isPending}
          className="btn-ghost !min-h-10 shrink-0 !px-4 !text-[9px] disabled:opacity-40"
        >
          <Plus size={12} aria-hidden /> Add
        </button>
      </form>
      {createSkill.isError && (
        <p className="mt-2 text-[11px] text-[#8a4b3a]">
          {errorMessage(createSkill.error)}
        </p>
      )}
    </div>
  );
}

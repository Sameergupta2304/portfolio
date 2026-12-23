import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  Building2,
  ExternalLink,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Share2,
  Sparkles,
  Trophy,
  User,
  Wrench,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { LoginPanel } from '../components/control/LoginPanel';
import { Loader } from '../components/ui/Loader';
import { ApiError } from '../lib/api';
import { usePageMeta } from '../lib/seo';
import { useLogout, useOwner } from '../lib/queries';
import type { Owner } from '../lib/types';
import { AchievementsAdmin } from './control/AchievementsAdmin';
import { ExperienceAdmin } from './control/ExperienceAdmin';
import { InterestsAdmin } from './control/InterestsAdmin';
import { MessagesAdmin } from './control/MessagesAdmin';
import { OrganizationAdmin } from './control/OrganizationAdmin';
import { OverviewView } from './control/OverviewView';
import { ProfileAdmin } from './control/ProfileAdmin';
import { ProjectEditor, ProjectsAdmin } from './control/ProjectsAdmin';
import { SectionsAdmin } from './control/SectionsAdmin';
import { SettingsAdmin } from './control/SettingsAdmin';
import { SkillsAdmin } from './control/SkillsAdmin';
import { SocialLinksAdmin } from './control/SocialLinksAdmin';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Overview',
    items: [
      { to: '/control', label: 'Dashboard', icon: LayoutDashboard, end: true },
    ],
  },
  {
    label: 'Portfolio',
    items: [
      { to: '/control/projects', label: 'Projects', icon: FolderKanban },
      { to: '/control/skills', label: 'Skills', icon: Wrench },
      { to: '/control/experience', label: 'Experience', icon: Briefcase },
      { to: '/control/achievements', label: 'Achievements', icon: Trophy },
      { to: '/control/interests', label: 'Beyond code', icon: Sparkles },
    ],
  },
  {
    label: 'Identity',
    items: [
      { to: '/control/profile', label: 'Profile', icon: User },
      { to: '/control/organization', label: 'Organisation', icon: Building2 },
      { to: '/control/social-links', label: 'Social links', icon: Share2 },
      { to: '/control/sections', label: 'Sections', icon: Layers },
    ],
  },
  {
    label: 'Site',
    items: [
      { to: '/control/settings', label: 'Settings', icon: Settings },
      { to: '/control/messages', label: 'Enquiries', icon: Inbox },
    ],
  },
];

export default function ControlPage() {
  const owner = useOwner();
  usePageMeta({ title: 'Control - Sameer Gupta', noIndex: true });

  if (owner.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <Loader label="Checking access" />
      </div>
    );
  }

  if (!owner.data) {
    const connectionIssue =
      owner.isError &&
      !(owner.error instanceof ApiError && [401, 403].includes(owner.error.status));
    return <LoginPanel connectionIssue={connectionIssue} />;
  }

  return <DashboardShell owner={owner.data} />;
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-6" aria-label="Dashboard">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-muted/70">
            {group.label}
          </p>
          <ul className="mt-2 space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-medium transition-colors ${
                        isActive
                          ? 'bg-white text-ink shadow-sm ring-1 ring-line'
                          : 'text-muted hover:bg-white/60 hover:text-ink'
                      }`
                    }
                  >
                    <Icon size={15} strokeWidth={1.7} aria-hidden />
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarContent({
  owner,
  onNavigate,
}: {
  owner: Owner;
  onNavigate?: () => void;
}) {
  const logout = useLogout();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-2">
        <Link to="/control" className="flex items-center gap-3" onClick={onNavigate}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white font-serif text-sm">
            SG
          </span>
          <span>
            <span className="block font-serif text-lg leading-none text-ink">Control</span>
            <span className="mt-1 block text-[8px] uppercase tracking-[0.2em] text-muted">
              Portfolio
            </span>
          </span>
        </Link>
      </div>

      <div className="mt-8 flex-1 overflow-y-auto pr-1">
        <NavItems onNavigate={onNavigate} />
      </div>

      <div className="mt-6 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-3 px-2">
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium text-ink">
              {owner.first_name || owner.username}
            </p>
            <p className="truncate text-[10px] text-muted">{owner.email}</p>
          </div>
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:border-taupe hover:text-ink"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={13} />
          </button>
        </div>
        <a
          href="/"
          className="mt-3 flex items-center gap-2 px-2 text-[9px] uppercase tracking-[0.16em] text-muted transition hover:text-ink"
        >
          <ExternalLink size={11} aria-hidden /> View public site
        </a>
      </div>
    </div>
  );
}

function DashboardShell({ owner }: { owner: Owner }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-ivory">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-line bg-white/55 px-4 py-5 backdrop-blur-xl lg:block">
        <SidebarContent owner={owner} />
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-ivory/90 px-5 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/60 text-ink"
          aria-label="Open dashboard menu"
        >
          <Menu size={16} />
        </button>
        <span className="font-serif text-lg text-ink">Control</span>
        <a
          href="/"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/60 text-ink"
          aria-label="View public site"
        >
          <ExternalLink size={14} />
        </a>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-line bg-ivory px-4 py-5 lg:hidden"
            >
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="absolute right-4 top-5 flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted"
                aria-label="Close menu"
              >
                <X size={14} />
              </button>
              <div className="h-full pt-2">
                <SidebarContent owner={owner} onNavigate={() => setMenuOpen(false)} />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="lg:pl-[248px]">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Routes>
            <Route index element={<OverviewView />} />
            <Route path="projects" element={<ProjectsAdmin />} />
            <Route path="projects/new" element={<ProjectEditor />} />
            <Route path="projects/:id" element={<ProjectEditor />} />
            <Route path="skills" element={<SkillsAdmin />} />
            <Route path="experience" element={<ExperienceAdmin />} />
            <Route path="achievements" element={<AchievementsAdmin />} />
            <Route path="interests" element={<InterestsAdmin />} />
            <Route path="profile" element={<ProfileAdmin />} />
            <Route path="organization" element={<OrganizationAdmin />} />
            <Route path="social-links" element={<SocialLinksAdmin />} />
            <Route path="sections" element={<SectionsAdmin />} />
            <Route path="settings" element={<SettingsAdmin />} />
            <Route path="messages" element={<MessagesAdmin />} />
            <Route path="*" element={<Navigate to="/control" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

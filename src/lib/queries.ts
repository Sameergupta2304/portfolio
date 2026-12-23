import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrapList } from './api';
import type {
  Achievement,
  ContactPayload,
  Experience,
  Interest,
  ListResponse,
  Organization,
  Overview,
  Owner,
  Profile,
  ProjectSummary,
  PublicProject,
  SiteSection,
  SiteSettings,
  SkillCategory,
  SocialLink,
} from './types';

export const qk = {
  profile: ['profile'],
  organization: ['organization'],
  settings: ['settings'],
  sections: ['sections'],
  socials: ['socials'],
  interests: ['interests'],
  skills: ['skills'],
  experience: ['experience'],
  achievements: ['achievements'],
  projects: ['projects'],
  project: (slug: string) => ['project', slug],
  owner: ['owner'],
  overview: ['overview'],
  control: (key: string) => ['control', key],
} as const;

// --- Public ---------------------------------------------------------------

export function useProfile() {
  return useQuery({ queryKey: qk.profile, queryFn: () => api.get<Profile>('/profile/') });
}

export function useOrganization() {
  return useQuery({
    queryKey: qk.organization,
    queryFn: () => api.get<Organization>('/organization/'),
  });
}

export function useSettings() {
  return useQuery({
    queryKey: qk.settings,
    queryFn: () => api.get<SiteSettings>('/settings/'),
  });
}

export function useSections() {
  return useQuery({
    queryKey: qk.sections,
    queryFn: () => api.get<SiteSection[]>('/sections/'),
  });
}

export function useSocialLinks() {
  return useQuery({
    queryKey: qk.socials,
    queryFn: () => api.get<SocialLink[]>('/social-links/'),
  });
}

export function useInterests() {
  return useQuery({
    queryKey: qk.interests,
    queryFn: () => api.get<Interest[]>('/interests/'),
  });
}

export function useSkills() {
  return useQuery({
    queryKey: qk.skills,
    queryFn: () => api.get<SkillCategory[]>('/skills/'),
  });
}

export function useExperience() {
  return useQuery({
    queryKey: qk.experience,
    queryFn: () => api.get<Experience[]>('/experience/'),
  });
}

export function useAchievements() {
  return useQuery({
    queryKey: qk.achievements,
    queryFn: () => api.get<Achievement[]>('/achievements/'),
  });
}

export function useProjects() {
  return useQuery({
    queryKey: qk.projects,
    queryFn: () =>
      api
        .get<ListResponse<ProjectSummary>>('/projects/?page_size=100')
        .then(unwrapList),
  });
}

export function useProject(slug: string | undefined) {
  return useQuery({
    queryKey: qk.project(slug ?? ''),
    enabled: Boolean(slug),
    queryFn: () => api.get<PublicProject>(`/projects/${slug}/`),
  });
}

export function useSection(key: string) {
  const { data } = useSections();
  return data?.find((section) => section.key === key);
}

// --- Auth / owner ---------------------------------------------------------

export function useOwner() {
  return useQuery({
    queryKey: qk.owner,
    queryFn: () => api.get<Owner>('/auth/me/'),
    retry: false,
    staleTime: 1000 * 60,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      api.post<Owner>('/auth/login/', credentials),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<void>('/auth/logout/'),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useOverview(enabled = true) {
  return useQuery({
    queryKey: qk.overview,
    queryFn: () => api.get<Overview>('/control/overview/'),
    enabled,
  });
}

// --- Control collections --------------------------------------------------

export function useCollection<T>(key: string, path: string, enabled = true) {
  return useQuery({
    queryKey: qk.control(key),
    queryFn: () => api.get<ListResponse<T>>(path).then(unwrapList),
    enabled,
  });
}

export function useControlItem<T>(key: string, path: string, enabled = true) {
  return useQuery({
    queryKey: ['control-item', key, path],
    queryFn: () => api.get<T>(path),
    enabled,
  });
}

export function useApiMutation<TData, TVars>(
  fn: (vars: TVars) => Promise<TData>,
  options?: { onSuccess?: (data: TData, vars: TVars) => void },
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (data, vars) => {
      queryClient.invalidateQueries();
      options?.onSuccess?.(data, vars);
    },
  });
}

export function useContact() {
  return useMutation({
    mutationFn: (payload: ContactPayload) =>
      api.post<{ detail: string }>('/contact/', payload),
  });
}

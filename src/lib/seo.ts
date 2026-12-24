import { useEffect } from 'react';

export const SITE_URL = 'https://sameergupta.co.in';

interface PageMeta {
  title: string;
  description?: string;
  image?: string;
  noIndex?: boolean;
}

function setMeta(attr: 'name' | 'property', key: string, content?: string) {
  const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) {
    existing?.remove();
    return;
  }
  const tag = existing ?? document.createElement('meta');
  if (!existing) {
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonical(href?: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function absoluteUrl(value?: string): string | undefined {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  const path = value.startsWith('/') ? value : `/${value}`;
  return new URL(path, SITE_URL).toString();
}

function canonicalUrl(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return new URL(path, SITE_URL).toString();
}

export function usePageMeta({ title, description, image, noIndex }: PageMeta) {
  useEffect(() => {
    const imageUrl = absoluteUrl(image);
    const canonical = noIndex ? undefined : canonicalUrl();
    document.title = title;
    setCanonical(canonical);
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:url', canonical);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('property', 'og:image', imageUrl);
    setMeta('name', 'twitter:image', imageUrl);
    setMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
  }, [title, description, image, noIndex]);
}

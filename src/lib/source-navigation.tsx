import { Link as RouterLink, useRouter, useRouterState } from '@tanstack/react-router';
import { useCallback, useEffect, useMemo, type AnchorHTMLAttributes, type ReactNode } from 'react';

type Destination = string | { pathname?: string; search?: string; hash?: string; state?: unknown };
function hrefOf(to: Destination) {
  return typeof to === 'string' ? to : `${to.pathname ?? ''}${to.search ?? ''}${to.hash ?? ''}`;
}
export function useNavigate() {
  const router = useRouter();
  return useCallback((to: Destination | number, options?: { replace?: boolean; state?: unknown }) => {
    if (typeof to === 'number') { router.history.go(to); return; }
    return router.navigate({ href: hrefOf(to), replace: options?.replace ?? false, state: options?.state as never });
  }, [router]);
}
export function useLocation() {
  const location = useRouterState({ select: s => s.location });
  return useMemo(() => ({ pathname: location.pathname, search: location.searchStr, hash: location.hash, state: location.state as Record<string, any>, key: location.state.__TSR_key ?? '' }), [location]);
}
export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>() {
  const matches = useRouterState({ select: state => state.matches });
  const params = useMemo(() => matches.reduce((params, match) => ({ ...params, ...match.params }), {} as Record<string, string>), [matches]);
  return params as T;
}
type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: Destination; replace?: boolean; state?: unknown; children?: ReactNode };
export function Link({ to, replace, state, children, ...props }: LinkProps) {
  return <RouterLink to={hrefOf(to)} replace={replace} state={state as never} {...props}>{children}</RouterLink>;
}
export function Navigate({ to, replace = false }: { to: Destination; replace?: boolean }) {
  const navigate = useNavigate();
  const href = hrefOf(to);
  useEffect(() => { void navigate(href, { replace }); }, [navigate, href, replace]);
  return null;
}
export function useSearchParams(): [URLSearchParams, (next: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams), options?: { replace?: boolean }) => void] {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const setParams = useCallback((next: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams), options?: { replace?: boolean }) => {
    const value = typeof next === 'function' ? next(new URLSearchParams(location.search)) : next;
    const query = new URLSearchParams(value).toString();
    void navigate(`${location.pathname}${query ? `?${query}` : ''}${location.hash ? `#${location.hash}` : ''}`, options);
  }, [location, navigate]);
  return [params, setParams];
}
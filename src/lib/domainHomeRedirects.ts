// Hosts whose bare home page should open a specific page directly.
const DOMAIN_HOME_TARGETS = new Map([
  ["bazuki360aroma.com", "/business"],
  ["www.bazuki360aroma.com", "/business"],
]);

/**
 * Returns the path to send this visitor to, or null when the normal home page
 * should render. Only the bare home page on the listed hosts is redirected.
 */
export function domainHomeTarget(hostname: string, pathname: string): string | null {
  const host = hostname.toLowerCase().replace(/:\d+$/, "");
  const target = DOMAIN_HOME_TARGETS.get(host);
  if (!target) return null;
  if (pathname !== "/" && pathname !== "") return null;
  return target;
}

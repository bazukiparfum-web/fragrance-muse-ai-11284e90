// Hosts whose home page should open the diffuser collection directly.
const DIFFUSER_HOME_HOSTS = new Set([
  "bazuki360aroma.com",
  "www.bazuki360aroma.com",
]);

export const DIFFUSER_HOME_PATH = "/shop/diffusers";

/**
 * Returns the path to send this visitor to, or null when the normal home page
 * should render. Only the bare home page on the listed hosts is redirected.
 */
export function diffuserHomeTarget(hostname: string, pathname: string): string | null {
  const host = hostname.toLowerCase().replace(/:\d+$/, "");
  if (!DIFFUSER_HOME_HOSTS.has(host)) return null;
  if (pathname !== "/" && pathname !== "") return null;
  return DIFFUSER_HOME_PATH;
}

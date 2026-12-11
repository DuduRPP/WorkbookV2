export const BASE_PATH = "/WorkbookV2";

/** Builds a site link under the base path, always with a trailing slash. */
export function withBase(route: string): string {
  const trimmed = route.replace(/^\/+|\/+$/g, "");
  return trimmed ? `${BASE_PATH}/${trimmed}/` : `${BASE_PATH}/`;
}

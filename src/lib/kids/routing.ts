export interface CategoryNode {
  id: string | number;
  children?: readonly CategoryNode[];
}

export interface CourseCategoryRefs {
  slug: string;
  category: { id: string | number } | null;
  subCategory?: { id: string | number } | null;
}

export function kidsPath(path: string): string {
  return `/kids${path}`;
}

export function kidsCoursesHref(): string {
  return kidsPath('/courses');
}

export function kidsCourseHref(slug: string): string {
  return kidsPath(`/courses/${encodeURIComponent(slug)}`);
}

export function kidsLearnHref(courseSlug: string, lessonId: string | null): string {
  const base = kidsPath(`/learn/${encodeURIComponent(courseSlug)}`);
  return lessonId === null ? base : `${base}/${encodeURIComponent(lessonId)}`;
}

export function kidsLandingHref(slug: string): string {
  return kidsPath(`/landing/${encodeURIComponent(slug)}`);
}

export function kidsTelecomLandingHref(): string {
  return kidsLandingHref('telecom');
}

export function kidsTelecomAboutHref(): string {
  return `${kidsTelecomLandingHref()}/about`;
}

export function kidsAiLandingHref(): string {
  return kidsLandingHref('ai-for-kids');
}

export function subtreeIds(nodes: readonly CategoryNode[], rootId: string): Set<string> {
  const ids = new Set<string>();

  const collect = (node: CategoryNode): void => {
    ids.add(String(node.id));
    node.children?.forEach(collect);
  };

  const find = (list: readonly CategoryNode[]): boolean =>
    list.some((node) => {
      if (String(node.id) === rootId) {
        collect(node);
        return true;
      }
      return find(node.children ?? []);
    });

  find(nodes);
  return ids;
}

export function isInCategorySet(
  course: CourseCategoryRefs,
  categoryIds: ReadonlySet<string>,
): boolean {
  return [course.category, course.subCategory].some(
    (ref) => ref !== null && ref !== undefined && categoryIds.has(String(ref.id)),
  );
}

export function courseRedirectTarget(
  course: CourseCategoryRefs,
  kidsCategoryIds: ReadonlySet<string>,
): string | null {
  if (kidsCategoryIds.size === 0) return null;
  return isInCategorySet(course, kidsCategoryIds) ? kidsCourseHref(course.slug) : null;
}

export function learnRedirectTarget(
  course: CourseCategoryRefs,
  kidsCategoryIds: ReadonlySet<string>,
  lessonId: string | null,
): string | null {
  if (kidsCategoryIds.size === 0 || !isInCategorySet(course, kidsCategoryIds)) return null;
  return kidsLearnHref(course.slug, lessonId);
}

export function isKidsPath(pathname: string): boolean {
  return pathname === '/kids' || pathname.startsWith('/kids/');
}

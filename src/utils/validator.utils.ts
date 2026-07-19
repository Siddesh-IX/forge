const PROJECT_NAME_REGEX = /^[a-z][a-z0-9-]*$/;
const MAX_PROJECT_NAME_LENGTH = 50;

export function validateProjectName(name: string): string | null {
  if (!name.trim()) {
    return 'Project name is required';
  }
  if (name.length > MAX_PROJECT_NAME_LENGTH) {
    return `Project name must be ${MAX_PROJECT_NAME_LENGTH} characters or fewer`;
  }
  if (!PROJECT_NAME_REGEX.test(name)) {
    return 'Project name must start with a lowercase letter and contain only lowercase letters, numbers, and hyphens';
  }
  return null;
}

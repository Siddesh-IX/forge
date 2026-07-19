// FieldType now lives in core/types. This slim module keeps the `ConfigOption` alias
// and re-exports FieldType for the field components. Hardcoded question sets were
// removed — questions are generated at runtime (see core/ai + the store).
export { FieldType } from '@/types';
export type { GeneratedOption as ConfigOption } from '@/types';

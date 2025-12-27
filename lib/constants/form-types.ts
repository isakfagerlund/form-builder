export const FORM_TYPES = {
  WORK_REPORT: 'work_report',
  COMMISSIONING_PROTOCOL: 'commissioning_protocol',
} as const;

export type FormType = (typeof FORM_TYPES)[keyof typeof FORM_TYPES];

export const FORM_TYPE_LABELS: Record<FormType, string> = {
  [FORM_TYPES.WORK_REPORT]: 'Work Report',
  [FORM_TYPES.COMMISSIONING_PROTOCOL]: 'Commissioning Protocol',
};

export const FORM_TYPE_OPTIONS = Object.entries(FORM_TYPE_LABELS).map(
  ([value, label]) => ({
    value: value as FormType,
    label,
  })
);

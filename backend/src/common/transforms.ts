import { Transform } from 'class-transformer';

export const PHONE = /^01[3-9]\d{8}$/;

export const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

export const LowerCase = () =>
  Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );

// Stores +8801..., 8801... and 008801... the same way: 01...
export const Phone = () =>
  Transform(({ value }) =>
    typeof value === 'string'
      ? value.replace(/[\s-]/g, '').replace(/^(\+|00)?88(?=01)/, '')
      : value,
  );

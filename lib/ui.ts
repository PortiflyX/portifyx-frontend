import type { CSSProperties } from 'react';
/** Stagger index for the `.rise` / `.slide` animations. */
export const stagger = (i: number) => ({ '--i': i }) as CSSProperties;

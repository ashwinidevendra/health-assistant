import type { Product } from './types.ts';

export interface RoutineSteps {
  morning: Product[];
  night: Product[];
}

/** Her shelf products in the order to use them, morning and night. */
export function routineOrder(products: Product[]): RoutineSteps {
  const byStep = [...products].sort((a, b) => a.step - b.step);
  return {
    morning: byStep.filter((p) => p.time === 'am' || p.time === 'both'),
    night: byStep.filter((p) => p.time === 'pm' || p.time === 'both'),
  };
}

export interface ShelfAdvice {
  kind: 'clash' | 'gap';
  message: string;
}

/** Clashes between actives used at the same time, and basic gaps such as no sunscreen. */
export function shelfAdvice(products: Product[]): ShelfAdvice[] {
  const advice: ShelfAdvice[] = [];
  const has = (active: string) => products.some((p) => p.actives?.includes(active));
  const skincare = products.filter((p) => p.kind === 'skincare');

  if (has('retinol') && has('salicylic')) {
    advice.push({
      kind: 'clash',
      message: 'Retinol and salicylic acid can irritate together. Use them on different nights.',
    });
  }
  if (has('retinol') && has('vitamin-c')) {
    advice.push({
      kind: 'clash',
      message: 'Keep vitamin C for the morning and retinol for the night, never in the same routine.',
    });
  }
  if (skincare.length > 0 && !products.some((p) => p.reapplyDaily)) {
    advice.push({ kind: 'gap', message: 'No sunscreen yet. It protects every other step of your routine.' });
  }
  if (has('retinol') && !products.some((p) => p.reapplyDaily)) {
    advice.push({ kind: 'gap', message: 'Retinol makes skin sun-sensitive: add a sunscreen for the mornings.' });
  }
  if (skincare.length > 0 && !skincare.some((p) => p.step === 3)) {
    advice.push({ kind: 'gap', message: 'No moisturiser yet. Even oily skin needs a light one.' });
  }
  return advice;
}

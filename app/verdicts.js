// The verdict vocabulary: what each deal signal is called on the board, how the
// filter chips are ordered, and what the method note tells a shopper each label
// actually means. Kept apart from the controller so the wording lives in one
// place, and so a new verdict is added here and nowhere else.

export const VERDICTS = [
  { key: 'floor', label: 'Floor price', order: 3 },
  { key: 'sharp', label: 'Sharp cut', order: 2 },
  { key: 'fair', label: 'Fair cut', order: 1 },
  { key: 'routine', label: 'Routine', order: 0 }
];

/** Rank a deal's signal, so the board can sort on it without a string compare. */
export function signalRank(signal) {
  const found = VERDICTS.find((verdict) => verdict.key === signal);
  return found ? found.order : -1;
}

/** The label shown on a card and in the filter chips. */
export function signalLabel(signal, fallback) {
  return found(signal)?.label ?? fallback ?? signal;
}

/** What each verdict means, in the words the method note uses. */
export const MEANING = {
  floor: 'among the cheapest few percent of the store\u2019s catalogue',
  sharp: 'deeper than nearly every discount that store runs',
  fair: 'a real markdown, in line with the store\u2019s usual depth',
  routine: 'a sale, but no better than this store\u2019s everyday markdown'
};

function found(signal) {
  return VERDICTS.find((verdict) => verdict.key === signal);
}

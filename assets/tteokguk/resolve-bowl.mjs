// Returns bottom-to-top PNG paths relative to the asset directory.
export function resolveBowlLayers(variants, {
  broth = 'bone', honey = false, buldak = false,
  badCut = false, sujebi = false, ingredients = []
} = {}) {
  if (!Object.hasOwn(variants.broths, broth)) throw new Error('Unknown broth: ' + broth);
  const selected = new Set(ingredients);
  const shape = sujebi ? 'sujebi' : badCut ? 'uneven' : 'normal';
  const color = [honey && 'honey', buldak && 'buldak'].filter(Boolean).join('-') || 'plain';
  return [
    variants.bowl, variants.broths[broth],
    selected.has('kimchi') && variants.kimchiTint,
    variants.dough[shape][color],
    ...variants.toppings.filter(item => selected.has(item.id)).map(item => item.file)
  ].filter(Boolean);
}

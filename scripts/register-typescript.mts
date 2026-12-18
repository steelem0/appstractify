import { registerHooks } from 'node:module';

const sources = new URL('../src/app/', import.meta.url).href;

// Node strips types but does not resolve Angular's extensionless relative imports.
// Limit this adapter to the trusted framework sources used by docs:check.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ERR_MODULE_NOT_FOUND' &&
        specifier.startsWith('.') &&
        context.parentURL?.startsWith(sources) &&
        !/\.(?:ts|mts|js|json)$/.test(specifier)
      ) {
        return nextResolve(specifier + '.ts', context);
      }
      throw error;
    }
  },
});

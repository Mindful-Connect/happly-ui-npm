import withMarkdoc from '@markdoc/next.js';

import withSearch from './src/markdoc/search.mjs';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'ts', 'tsx'],
  output: 'export',
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    const registryUi = path.resolve(__dirname, '..', 'packages', 'registry', 'ui');
    const registryLib = path.resolve(__dirname, '..', 'packages', 'registry', 'lib');
    const registryHooks = path.resolve(__dirname, '..', 'packages', 'registry', 'hooks');

    // Ensure registry files can resolve packages from docs/node_modules
    config.resolve.modules = [
      ...(config.resolve.modules || []),
      path.resolve(__dirname, 'node_modules'),
    ];

    config.resolve.alias = {
      ...config.resolve.alias,
      // Point @/components/ui to registry source (single source of truth)
      '@/components/ui': registryUi,
      // Point shared lib files to registry source
      '@/lib/happly-ui-utils': path.resolve(registryLib, 'happly-ui-utils'),
      '@/lib/tv': path.resolve(registryLib, 'tv'),
      '@/lib/polymorphic': path.resolve(registryLib, 'polymorphic'),
      '@/lib/recursive-clone-children': path.resolve(registryLib, 'recursive-clone-children'),
      '@/lib/alert-utils': path.resolve(registryLib, 'alert-utils'),
      '@/lib/tag-utils': path.resolve(registryLib, 'tag-utils'),
      '@/lib/currency-input-utils': path.resolve(registryLib, 'currency-input-utils'),
      '@/lib/memoji': path.resolve(registryLib, 'memoji'),
      '@/lib/form-field-context': path.resolve(registryLib, 'form-field-context'),
      '@/lib/use-form-field-binding': path.resolve(registryLib, 'use-form-field-binding'),
      '@/lib/use-controllable-field-value': path.resolve(registryLib, 'use-controllable-field-value'),
      '@/lib/use-formatted-caret': path.resolve(registryLib, 'use-formatted-caret'),
      '@/lib/h-buddy-pose': path.resolve(registryLib, 'h-buddy-pose'),
      '@/lib/h-buddy-art': path.resolve(registryLib, 'h-buddy-art'),
      '@/lib/h-buddy-engine': path.resolve(registryLib, 'h-buddy-engine'),
      '@/lib/h-mark-art': path.resolve(registryLib, 'h-mark-art'),
      '@/lib/toast-scenes': path.resolve(registryLib, 'toast-scenes'),
      '@/lib/toast-store': path.resolve(registryLib, 'toast-store'),
      '@/lib/tab-pill': path.resolve(registryLib, 'tab-pill'),
      // Point @/hooks to registry hooks source
      '@/hooks': registryHooks,
      // Fix for headlessui 1.7.19 import error: transition/transition.js -> transitions/transition.js
      [path.resolve(
        __dirname,
        'node_modules/@headlessui/react/dist/components/transition/transition.js'
      )]: path.resolve(
        __dirname,
        'node_modules/@headlessui/react/dist/components/transitions/transition.js'
      ),
    };
    return config;
  },
};

export default withSearch(
  withMarkdoc({ schemaPath: './src/markdoc' })(nextConfig)
);

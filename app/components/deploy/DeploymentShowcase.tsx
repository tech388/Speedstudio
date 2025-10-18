import React from 'react';
import { motion } from 'framer-motion';

interface DeploymentFeature {
  name: string;
  logo: string;
  description: string;
  frameworks: string[];
  features: string[];
  status: 'active' | 'beta' | 'coming-soon';
}

const deploymentPlatforms: DeploymentFeature[] = [
  {
    name: 'Vercel',
    logo: 'https://cdn.simpleicons.org/vercel/white',
    description: 'Deploy to Vercel with automatic builds and global CDN',
    frameworks: ['Next.js', 'React', 'Vue', 'Nuxt', 'SvelteKit', 'Astro'],
    features: ['Auto builds', 'Custom domains', 'Preview deployments', 'Analytics'],
    status: 'active',
  },
  {
    name: 'Netlify', 
    logo: 'https://cdn.simpleicons.org/netlify',
    description: 'Deploy to Netlify with continuous deployment',
    frameworks: ['React', 'Vue', 'Angular', 'Gatsby', 'Nuxt', 'Static Sites'],
    features: ['Form handling', 'Functions', 'Split testing', 'Analytics'],
    status: 'active',
  },
  {
    name: 'Cloudflare Pages',
    logo: 'https://cdn.simpleicons.org/cloudflare',
    description: 'Deploy to Cloudflare Pages with edge computing',
    frameworks: ['React', 'Vue', 'Astro', 'Svelte', 'Static Sites'],
    features: ['Edge functions', 'Global CDN', 'Free SSL', 'Analytics'],
    status: 'beta',
  },
  {
    name: 'GitHub Pages',
    logo: 'https://cdn.simpleicons.org/github',
    description: 'Deploy static sites directly from GitHub repositories',
    frameworks: ['Static HTML', 'Jekyll', 'React', 'Vue'],
    features: ['Free hosting', 'Custom domains', 'HTTPS', 'GitHub integration'],
    status: 'active',
  },
  {
    name: 'GitLab Pages',
    logo: 'https://cdn.simpleicons.org/gitlab',
    description: 'Deploy to GitLab Pages with CI/CD integration',
    frameworks: ['Static HTML', 'React', 'Vue', 'Angular'],
    features: ['CI/CD integration', 'Custom domains', 'HTTPS', 'Access control'],
    status: 'active',
  },
];

export function DeploymentShowcase() {
  return (
    <div className="p-6 bg-bolt-elements-background-depth-1 rounded-lg border border-bolt-elements-borderColor">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-bolt-elements-textPrimary mb-2">
          🚀 Deploy Your Apps Anywhere
        </h2>
        <p className="text-bolt-elements-textSecondary">
          bolt.diy supports one-click deployment to multiple platforms. Build once, deploy everywhere.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {deploymentPlatforms.map((platform, index) => (
          <motion.div
            key={platform.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-4 bg-bolt-elements-background-depth-2 rounded-lg border border-bolt-elements-borderColor hover:border-bolt-elements-borderColorActive transition-colors"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-bolt-elements-background-depth-3 rounded-lg">
                <img
                  src={platform.logo}
                  alt={platform.name}
                  className="w-6 h-6"
                  style={platform.name === 'Vercel' ? { filter: 'invert(1)' } : {}}
                />
              </div>
              <div>
                <h3 className="font-semibold text-bolt-elements-textPrimary">{platform.name}</h3>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    platform.status === 'active'
                      ? 'bg-green-500/20 text-green-500'
                      : platform.status === 'beta'
                      ? 'bg-blue-500/20 text-blue-500'
                      : 'bg-gray-500/20 text-gray-500'
                  }`}
                >
                  {platform.status === 'active' ? 'Active' : platform.status === 'beta' ? 'Beta' : 'Coming Soon'}
                </span>
              </div>
            </div>

            <p className="text-sm text-bolt-elements-textSecondary mb-4">
              {platform.description}
            </p>

            <div className="mb-4">
              <h4 className="text-xs font-medium text-bolt-elements-textPrimary mb-2">Supported Frameworks:</h4>
              <div className="flex flex-wrap gap-1">
                {platform.frameworks.slice(0, 3).map((framework) => (
                  <span
                    key={framework}
                    className="text-xs px-2 py-1 bg-bolt-elements-background-depth-1 text-bolt-elements-textSecondary rounded"
                  >
                    {framework}
                  </span>
                ))}
                {platform.frameworks.length > 3 && (
                  <span className="text-xs px-2 py-1 bg-bolt-elements-background-depth-1 text-bolt-elements-textSecondary rounded">
                    +{platform.frameworks.length - 3} more
                  </span>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-medium text-bolt-elements-textPrimary mb-2">Features:</h4>
              <ul className="text-xs text-bolt-elements-textSecondary space-y-1">
                {platform.features.slice(0, 3).map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <div className="w-1 h-1 bg-bolt-elements-item-contentAccent rounded-full"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-bolt-elements-background-depth-2 rounded-lg border border-bolt-elements-borderColor">
        <h3 className="text-sm font-semibold text-bolt-elements-textPrimary mb-2">How Deployment Works:</h3>
        <ol className="text-sm text-bolt-elements-textSecondary space-y-2">
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-bolt-elements-item-contentAccent text-white rounded-full flex items-center justify-center text-xs font-bold">
              1
            </span>
            <span>Create your application using bolt.diy's AI-powered development environment</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-bolt-elements-item-contentAccent text-white rounded-full flex items-center justify-center text-xs font-bold">
              2
            </span>
            <span>Connect your deployment platform accounts in Settings → Connections</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-bolt-elements-item-contentAccent text-white rounded-full flex items-center justify-center text-xs font-bold">
              3
            </span>
            <span>Click the Deploy button and select your preferred platform</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-bolt-elements-item-contentAccent text-white rounded-full flex items-center justify-center text-xs font-bold">
              4
            </span>
            <span>bolt.diy automatically builds and deploys your app with a live URL</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
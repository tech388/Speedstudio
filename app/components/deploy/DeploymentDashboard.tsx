import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@nanostores/react';
import { vercelConnection } from '~/lib/stores/vercel';
import { netlifyConnection } from '~/lib/stores/netlify';
import { DeploymentShowcase } from './DeploymentShowcase';

interface DeployedProject {
  id: string;
  name: string;
  platform: string;
  url: string;
  status: 'deployed' | 'building' | 'failed';
  deployedAt: Date;
  framework?: string;
}

export function DeploymentDashboard() {
  const vercelConn = useStore(vercelConnection);
  const netlifyConn = useStore(netlifyConnection);
  const [activeTab, setActiveTab] = useState<'showcase' | 'projects'>('showcase');

  // Mock deployed projects data - in real app, this would come from your stores
  const deployedProjects: DeployedProject[] = [
    ...(vercelConn.stats?.projects || []).map(p => ({
      id: p.id,
      name: p.name,
      platform: 'Vercel',
      url: `https://${p.name}.vercel.app`,
      status: (p.latestDeployments?.[0]?.state === 'READY' ? 'deployed' : 'building') as any,
      deployedAt: new Date(p.createdAt),
      framework: p.framework,
    })),
    ...(netlifyConn.stats?.sites || []).map(s => ({
      id: s.id,
      name: s.name,
      platform: 'Netlify',
      url: s.ssl_url || s.url,
      status: (s.published_deploy?.state === 'ready' ? 'deployed' : 'building') as any,
      deployedAt: new Date(s.created_at),
    })),
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bolt-elements-textPrimary">
            Deployment Center
          </h1>
          <p className="text-bolt-elements-textSecondary">
            Manage and deploy your applications to multiple platforms
          </p>
        </div>
        
        <div className="flex rounded-lg border border-bolt-elements-borderColor overflow-hidden">
          <button
            onClick={() => setActiveTab('showcase')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${ 
              activeTab === 'showcase'
                ? 'bg-bolt-elements-item-contentAccent text-white'
                : 'bg-bolt-elements-background text-bolt-elements-textSecondary hover:text-bolt-elements-textPrimary'
            }`}
          >
            Platforms
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'projects'
                ? 'bg-bolt-elements-item-contentAccent text-white'
                : 'bg-bolt-elements-background text-bolt-elements-textSecondary hover:text-bolt-elements-textPrimary'
            }`}
          >
            Deployed Projects
          </button>
        </div>
      </div>

      {activeTab === 'showcase' && <DeploymentShowcase />}

      {activeTab === 'projects' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {deployedProjects.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-bolt-elements-background-depth-2 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="i-ph:rocket text-2xl text-bolt-elements-textSecondary" />
              </div>
              <h3 className="text-lg font-medium text-bolt-elements-textPrimary mb-2">
                No Deployed Projects Yet
              </h3>
              <p className="text-bolt-elements-textSecondary mb-6">
                Start building and deploying your applications with bolt.diy
              </p>
              <button
                onClick={() => setActiveTab('showcase')}
                className="px-4 py-2 bg-bolt-elements-item-contentAccent text-white rounded-lg hover:bg-bolt-elements-item-contentAccentHover transition-colors"
              >
                View Deployment Options
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {deployedProjects.map((project) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-bolt-elements-background-depth-1 rounded-lg border border-bolt-elements-borderColor hover:border-bolt-elements-borderColorActive transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-bolt-elements-background-depth-2 rounded-lg">
                        <img
                          src={`https://cdn.simpleicons.org/${project.platform.toLowerCase()}`}
                          alt={project.platform}
                          className="w-6 h-6"
                          style={project.platform === 'Vercel' ? { filter: 'invert(1)' } : {}}
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold text-bolt-elements-textPrimary">
                          {project.name}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-bolt-elements-textSecondary">
                          <span>{project.platform}</span>
                          {project.framework && (
                            <>
                              <span>•</span>
                              <span>{project.framework}</span>
                            </>
                          )}
                          <span>•</span>
                          <span>{project.deployedAt.toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 text-xs font-medium rounded-full ${
                          project.status === 'deployed'
                            ? 'bg-green-500/20 text-green-500'
                            : project.status === 'building'
                            ? 'bg-blue-500/20 text-blue-500'
                            : 'bg-red-500/20 text-red-500'
                        }`}
                      >
                        {project.status === 'deployed' ? 'Live' : project.status === 'building' ? 'Building' : 'Failed'}
                      </span>
                      
                      {project.status === 'deployed' && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 text-xs bg-bolt-elements-item-contentAccent text-white rounded-lg hover:bg-bolt-elements-item-contentAccentHover transition-colors"
                        >
                          Visit Site
                        </a>
                      )}
                    </div>
                  </div>

                  {project.status === 'deployed' && (
                    <div className="mt-3 pt-3 border-t border-bolt-elements-borderColor">
                      <div className="flex items-center gap-2 text-sm text-bolt-elements-textSecondary">
                        <div className="i-ph:link w-4 h-4" />
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-bolt-elements-item-contentAccent hover:underline"
                        >
                          {project.url}
                        </a>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
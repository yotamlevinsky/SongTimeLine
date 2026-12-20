import { Project } from '../types/music';

const STORAGE_KEY = 'music-canvas-projects';
const CURRENT_PROJECT_KEY = 'music-canvas-current';

export const saveProject = (project: Project): void => {
  try {
    const projects = getAllProjects();
    const index = projects.findIndex(p => p.id === project.id);

    if (index >= 0) {
      projects[index] = project;
    } else {
      projects.push(project);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    localStorage.setItem(CURRENT_PROJECT_KEY, project.id);
  } catch (error) {
    console.error('Failed to save project:', error);
  }
};

export const getAllProjects = (): Project[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load projects:', error);
    return [];
  }
};

export const getProject = (id: string): Project | undefined => {
  const projects = getAllProjects();
  return projects.find(p => p.id === id);
};

export const getCurrentProjectId = (): string | null => {
  return localStorage.getItem(CURRENT_PROJECT_KEY);
};

export const deleteProject = (id: string): void => {
  try {
    const projects = getAllProjects();
    const filtered = projects.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));

    if (getCurrentProjectId() === id) {
      localStorage.removeItem(CURRENT_PROJECT_KEY);
    }
  } catch (error) {
    console.error('Failed to delete project:', error);
  }
};

export const createNewProject = (): Project => {
  return {
    id: generateId(),
    name: `Composition ${new Date().toLocaleDateString()}`,
    totalDuration: 60, // Default 60 seconds
    elements: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
};

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

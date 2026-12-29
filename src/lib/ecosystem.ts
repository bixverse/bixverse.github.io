/** Lookups in the list of projects. */

import { ecosystem, type Project } from "../data/ecosystem.ts";

/**
 * Finds a project by its name.
 *
 * @param name - Repository name.
 * @returns The project.
 * @throws If the ecosystem has none by that name.
 */
export function findProject(name: string): Project {
  const project = ecosystem
    .flatMap((group) => group.projects)
    .find((candidate) => candidate.name === name);
  if (!project) throw new Error(`No project "${name}" in the ecosystem`);
  return project;
}

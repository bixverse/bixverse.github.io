/** Lookups and formatting for the benchmark data in src/data. */

import type { Bar, BarGroup, Source, Topic } from "../data/benchmarks.ts";

/**
 * Links to a source file at its commit.
 *
 * @param source - The pinned file.
 * @returns The GitHub URL.
 */
export function sourceUrl(source: Source): string {
  return `https://github.com/bixverse/${source.repo}/blob/${source.sha}/${source.file}`;
}

/**
 * Describes a source file for a link text.
 *
 * @param source - The pinned file.
 * @returns Repository and file, with the short commit unless it is "main".
 */
export function sourceLabel(source: Source): string {
  const commit =
    source.sha === "main" ? "" : ` at commit ${source.sha.slice(0, 7)}`;
  return `${source.repo}, ${source.file}${commit}`;
}

/**
 * Finds a topic by its id.
 *
 * @param topics - Where to look.
 * @param id - The topic's id.
 * @returns The topic.
 * @throws If there is none.
 */
export function findTopic<T extends Topic>(
  topics: readonly T[],
  id: string,
): T {
  const topic = topics.find((candidate) => candidate.id === id);
  if (!topic) throw new Error(`No benchmark topic "${id}"`);
  return topic;
}

/**
 * Finds a group of bars by its name.
 *
 * @param topic - Where to look.
 * @param name - The group's name.
 * @returns The group.
 * @throws If there is none.
 */
export function findGroup(topic: Topic, name: string): BarGroup {
  const group = topic.groups.find((candidate) => candidate.name === name);
  if (!group) throw new Error(`No group "${name}" in topic "${topic.id}"`);
  return group;
}

/**
 * Finds a bar by its label.
 *
 * @param group - Where to look.
 * @param label - The bar's label.
 * @returns The bar.
 * @throws If there is none.
 */
export function findBar(group: BarGroup, label: string): Bar {
  const bar = group.bars.find((candidate) => candidate.label === label);
  if (!bar) throw new Error(`No bar "${label}" in group "${group.name}"`);
  return bar;
}

/**
 * Reads a figure as the sources print it.
 *
 * @param figure - Digits, with or without thousands separators.
 * @returns The number.
 */
export function parseFigure(figure: string): number {
  return Number(figure.replace(/,/g, ""));
}

/**
 * Tells our own tools from the others in a table, by name.
 *
 * @param label - Framework name.
 * @returns True for bixverse, and for Scanpy with scbix.
 */
export function isOurs(label: string): boolean {
  return label.includes("bix");
}

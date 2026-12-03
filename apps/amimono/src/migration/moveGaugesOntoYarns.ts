import { Database, get, ref, update } from 'firebase/database';
import { V2_ROOT } from 'shared/localFirst/dataShape';

const PROJECTS_ROOT = `${V2_ROOT}/amimono/projects`;

type StoredGauge = { stitches?: number; rows?: number; needleMm?: number };

type StoredProject = {
  gauge?: StoredGauge;
  yarns?: Record<string, unknown>;
};

// Earlier versions saved one gauge on the project rather than gauges on each
// yarn. A project with a gauge and no yarn gets an unnamed yarn to hold it.
export async function moveGaugesOntoYarns(database: Database) {
  const projects: Record<string, StoredProject> | null = (
    await get(ref(database, PROJECTS_ROOT))
  ).val();

  const updates = Object.fromEntries(
    Object.entries(projects ?? {})
      .filter(([, project]) => project.gauge)
      .flatMap(([projectId, project]): [string, unknown][] => [
        ...createYarnGaugeUpdates(projectId, project),
        [`${projectId}/gauge`, null],
      ]),
  );
  if (Object.keys(updates).length === 0) return;

  await update(ref(database, PROJECTS_ROOT), updates);
}

function createYarnGaugeUpdates(
  projectId: string,
  project: StoredProject,
): [string, unknown][] {
  const createGauge = () => {
    const id = crypto.randomUUID();
    return { [id]: { ...project.gauge, id, position: 1 } };
  };

  const yarnIds = Object.keys(project.yarns ?? {});
  if (!yarnIds.length) {
    const yarnId = crypto.randomUUID();
    return [
      [
        `${projectId}/yarns/${yarnId}`,
        { id: yarnId, name: '', position: 1, gauges: createGauge() },
      ],
    ];
  }

  return yarnIds.map((yarnId) => [
    `${projectId}/yarns/${yarnId}/gauges`,
    createGauge(),
  ]);
}

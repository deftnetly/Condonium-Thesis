export const PEOPLE_PER_OCCUPIED_UNIT = 3.8;

export function estimatePopulation(occupiedUnits: number | null) {
  return occupiedUnits === null ? null : Math.round(occupiedUnits * PEOPLE_PER_OCCUPIED_UNIT);
}

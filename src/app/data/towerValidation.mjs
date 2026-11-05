export function parseTowerForm(form) {
  const name = form.name.trim();
  if (!name) throw new Error('Enter a tower name.');
  const integer = (value, label, minimum) => {
    const number = Number(value);
    if (String(value).trim() === '' || !Number.isSafeInteger(number) || number < minimum) {
      throw new Error(`${label} must be a whole number of at least ${minimum}.`);
    }
    return number;
  };
  const units = integer(form.units, 'Total units', 1);
  let occupiedUnits = null;
  if (form.occupancyMode !== 'unknown') {
    const value = Number(form.occupancy);
    if (String(form.occupancy).trim() === '' || !Number.isFinite(value) || value < 0) {
      throw new Error('Enter an occupancy value of zero or more, or choose Not reported.');
    }
    if (form.occupancyMode === 'percent') {
      if (value > 100) throw new Error('Occupancy percentage cannot exceed 100%.');
      occupiedUnits = Math.round(units * value / 100);
    } else {
      occupiedUnits = integer(form.occupancy, 'Occupied units', 0);
      if (occupiedUnits > units) throw new Error('Occupied units cannot exceed total units.');
    }
  }
  const dataYear = integer(form.dataYear, 'Data Year', 1800);
  if (dataYear > 2100) throw new Error('Data Year cannot exceed 2100.');
  return { name, region: form.region, address: form.address.trim(), units, occupiedUnits,
    floors: integer(form.floors, 'Floors', 1), dataYear };
}

export function towerErrorMessage(error) {
  const message = error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Please try again.';
  if (error?.code === '23503') return 'This tower has linked records. Remove or reassign those records before deleting it.';
  if (error?.code === '42501') return 'Your account does not have permission to change this tower. Sign in with an authorized admin account.';
  if (message.includes('occupied_units') && message.includes('null')) return 'The database requires occupied units. Apply supabase/make_occupied_units_optional.sql to allow unreported occupancy.';
  return message;
}

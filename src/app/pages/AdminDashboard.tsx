import { useEffect, useRef, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { NcrMap } from '../components/NcrMap';
import { ReportsPage } from '../components/ReportsPage';
import { StatisticsDashboard } from '../components/StatisticsDashboard';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Plus, Edit, Trash2, Search, Building2, ExternalLink } from 'lucide-react';
import { TowersProvider, useTowers } from '../context/TowersContext';
import { REGIONS, type Tower, type User } from '../data/mockData';
import { TowerForm } from '../components/TowerForm';
import { CityBadge } from '../components/CityBadge';
import { RecordPagination } from '../components/RecordPagination';
import { towerErrorMessage } from '../data/towerValidation.mjs';
import { getUsers } from '../data/userService';
import { useDashboardSection } from '../data/dashboardNavigation';
import { TowerData } from '../components/TowerData';
import { UserPasswordResetButton } from '../components/UserPasswordResetButton';
import { TowerSuggestionsPage } from '../components/TowerSuggestionsPage';
import { towerMapsUrl } from '../data/towerMap';

const PAGE_SIZE = 12;

export function AdminDashboard() {
  return (
    <TowersProvider>
      <AdminDashboardContent />
    </TowersProvider>
  );
}

function AdminDashboardContent() {
  const activeTab = useDashboardSection('admin');
  const { towers, loading: towersLoading, error: towersError, addTower, updateTower, deleteTower } = useTowers();
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [towerPage, setTowerPage] = useState(1);
  const [towerSearch, setTowerSearch] = useState('');
  const [towerCity, setTowerCity] = useState('all');
  const [towerYear, setTowerYear] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [isAddTowerOpen, setIsAddTowerOpen] = useState(false);
  const [editingTower, setEditingTower] = useState<Tower | null>(null);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch((error) => setUsersError(error instanceof Error ? error.message : 'Unable to load users from Supabase.'))
      .finally(() => setUsersLoading(false));
  }, []);

  const [savingTower, setSavingTower] = useState(false);
  const [deletingTower, setDeletingTower] = useState<Tower | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const deletePending = useRef(false);

  const handleDeleteTower = async () => {
    if (!deletingTower || deletePending.current) return;
    deletePending.current = true;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteTower(deletingTower.id);
      setDeletingTower(null);
    } catch (error) {
      setDeleteError(towerErrorMessage(error));
    } finally {
      deletePending.current = false;
      setDeleting(false);
    }
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const towerYears = [...new Set(towers.map(tower => tower.dataYear))].sort((a, b) => b - a);
  const search = towerSearch.trim().toLowerCase();
  const filteredTowers = towers.filter(t =>
    (towerCity === 'all' || t.region === towerCity) &&
    (towerYear === 'all' || String(t.dataYear) === towerYear) &&
    (t.name.toLowerCase().includes(search) ||
      t.region.toLowerCase().includes(search) ||
      t.address.toLowerCase().includes(search))
  );

  const towerPageCount = Math.ceil(filteredTowers.length / PAGE_SIZE);
  const activeTowerPage = Math.max(1, Math.min(towerPage, towerPageCount));
  const firstTowerIndex = (activeTowerPage - 1) * PAGE_SIZE;
  const lastTowerIndex = Math.min(firstTowerIndex + PAGE_SIZE, filteredTowers.length);

  const userQuery = userSearch.trim().toLowerCase();
  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(userQuery) ||
    u.email?.toLowerCase().includes(userQuery)
  );

  return (
    <DashboardLayout activeTab={activeTab}>
      {activeTab === 'dashboard' && <StatisticsDashboard />}
      {activeTab === 'regions' && <NcrMap />}
      {activeTab === 'tower-data' && <TowerData />}
      {activeTab === 'reports' && <ReportsPage role="admin" />}
      {activeTab === 'review-suggestions' && <TowerSuggestionsPage canReview />}

      {activeTab === 'towers' && (
        <div className="space-y-6">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Manage towers</h2>
            </div>
            
            <Button className="gap-2" onClick={() => setIsAddTowerOpen(true)}>
              <Plus className="w-4 h-4" />Add Tower
            </Button>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <CardTitle>Tower records</CardTitle>
                  {!towersLoading && !towersError && filteredTowers.length > 0 && (
                    <p role="status" className="mt-1 text-sm text-muted-foreground">{firstTowerIndex + 1}–{lastTowerIndex} of {filteredTowers.length} records</p>
                  )}
                </div>
                <div className="flex flex-wrap items-end gap-3">
                <label className="space-y-1 text-sm">
                  <span className="block">City</span>
                  <select className="h-9 rounded-md border border-border bg-card px-3" value={towerCity} onChange={e => { setTowerCity(e.target.value); setTowerPage(1); }}>
                    <option value="all">All cities</option>
                    {REGIONS.map(city => <option key={city} value={city}>{city}</option>)}
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="block">Data Year</span>
                  <select className="h-9 rounded-md border border-border bg-card px-3" value={towerYear} onChange={e => { setTowerYear(e.target.value); setTowerPage(1); }}>
                    <option value="all">All years</option>
                    {towerYears.map(year => <option key={year} value={year}>{year}</option>)}
                  </select>
                </label>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search towers..."
                    aria-label="Search towers"
                    value={towerSearch}
                    onChange={(e) => { setTowerSearch(e.target.value); setTowerPage(1); }}
                    className="pl-9"
                  />
                </div>
                {(towerCity !== 'all' || towerYear !== 'all' || towerSearch) && <Button variant="outline" onClick={() => { setTowerCity('all'); setTowerYear('all'); setTowerSearch(''); setTowerPage(1); }}>Clear filters</Button>}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {towersLoading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading towers…</p>
                </div>
              ) : towersError ? (
                <div className="text-center py-12">
                  <Building2 className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
                  <p className="font-medium text-muted-foreground">{towersError}</p>
                </div>
              ) : (
              <Table className="mobile-records">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Floors</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Data Year</TableHead>
                    <TableHead>Occupancy</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTowers.length === 0 && <TableRow><TableCell colSpan={8} className="py-10 text-center text-muted-foreground">No towers match your search and filters.</TableCell></TableRow>}
                  {filteredTowers.slice(firstTowerIndex, lastTowerIndex).map(tower => (
                    <TableRow key={tower.id}>
                      <TableCell data-label="Name" className="font-medium">{tower.name}</TableCell>
                      <TableCell data-label="City"><CityBadge city={tower.region} /></TableCell>
                      <TableCell data-label="Address"><TowerAddressLink tower={tower} /></TableCell>
                      <TableCell data-label="Floors">{tower.floors}</TableCell>
                      <TableCell data-label="Units">{tower.units.toLocaleString()}</TableCell>
                      <TableCell data-label="Data year">{tower.dataYear}</TableCell>
                      <TableCell data-label="Occupancy">
                        <span className="text-sm text-muted-foreground">
                          {tower.occupiedUnits === null ? 'Not reported' : `${((tower.occupiedUnits / tower.units) * 100).toFixed(1)}%`}
                        </span>
                      </TableCell>
                      <TableCell data-label="Actions">
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" aria-label={`Edit ${tower.name}`} onClick={() => setEditingTower(tower)}>
                            <Edit className="w-4 h-4" /><span className="sm:hidden">Edit</span>
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            aria-label={`Delete ${tower.name}`}
                            onClick={() => { setDeleteError(''); setDeletingTower(tower); }}
                          >
                            <Trash2 className="w-4 h-4 text-danger-ink" /><span className="sm:hidden">Delete</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              )}
              {!towersLoading && !towersError && (
                <RecordPagination page={activeTowerPage} pageCount={towerPageCount} onPageChange={setTowerPage} />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Manage users</h2>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle>All Users ({filteredUsers.length})</CardTitle>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search users..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading users from Supabase...</p>
                </div>
              ) : usersError ? (
                <div className="text-center py-12">
                  <Building2 className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
                  <p className="font-medium text-muted-foreground">Unable to load users: {usersError}</p>
                </div>
              ) : (
              <Table className="mobile-records">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map(user => (
                    <TableRow key={user.id}>
                      <TableCell data-label="Name" className="font-medium">{user.name}</TableCell>
                      <TableCell data-label="Email">{user.email ?? 'Not available'}</TableCell>
                      <TableCell data-label="Role">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-200'
                            : 'bg-info-soft text-info-ink'
                        }`}>
                          {user.role === 'admin' ? 'Admin' : 'User'}
                        </span>
                      </TableCell>
                      <TableCell data-label="Created">{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell data-label="Actions">
                        <div className="flex gap-2">
                          <UserPasswordResetButton name={user.name} email={user.email} />
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={user.role === 'admin'}
                          >
                            <Trash2 className="w-4 h-4 text-danger-ink" /><span className="sm:hidden">Delete</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}
      <Dialog open={isAddTowerOpen || editingTower !== null} onOpenChange={open => {
        if (!open && !savingTower) { setIsAddTowerOpen(false); setEditingTower(null); }
      }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTower ? 'Edit Tower' : 'Add New Tower'}</DialogTitle>
            <DialogDescription>Enter tower details and occupancy, then save.</DialogDescription>
          </DialogHeader>
          <TowerForm key={editingTower?.id ?? 'new'} tower={editingTower ?? undefined}
            onBusyChange={setSavingTower}
            onCancel={() => { setIsAddTowerOpen(false); setEditingTower(null); }}
            onSave={async value => {
              if (editingTower) await updateTower({ ...value, id: editingTower.id });
              else await addTower(value);
              setIsAddTowerOpen(false); setEditingTower(null);
            }} />
        </DialogContent>
      </Dialog>
      <Dialog open={deletingTower !== null} onOpenChange={open => { if (!open && !deleting) setDeletingTower(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete tower?</DialogTitle>
            <DialogDescription>Delete {deletingTower?.name}? This permanently removes the tower from the database.</DialogDescription>
          </DialogHeader>
          {deleteError && <p role="alert" className="text-sm text-danger-ink">{deleteError}</p>}
          <DialogFooter>
            <Button variant="outline" disabled={deleting} onClick={() => setDeletingTower(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleting} onClick={handleDeleteTower}>{deleting ? 'Deleting…' : 'Delete Tower'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

function TowerAddressLink({ tower }: { tower: Tower }) {
  const address = tower.address?.trim();

  return (
    <a
      href={towerMapsUrl(tower)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-baseline gap-1.5 rounded-sm text-info-ink underline decoration-info-border underline-offset-2 hover:text-info-ink hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <span className="min-w-0 break-words">{address || 'Find on map'}</span>
      <ExternalLink aria-hidden="true" className="relative top-0.5 size-3 shrink-0" />
      <span className="sr-only"> (open {tower.name} in Google Maps in a new tab)</span>
    </a>
  );
}

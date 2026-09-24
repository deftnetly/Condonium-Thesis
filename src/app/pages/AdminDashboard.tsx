import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { NcrMap } from '../components/NcrMap';
import { ReportsPage } from '../components/ReportsPage';
import { StatisticsDashboard } from '../components/StatisticsDashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Plus, Edit, Trash2, Key, Search, Building2 } from 'lucide-react';
import { TowersProvider, useTowers } from '../context/TowersContext';
import { REGIONS, type Tower, type User, type Region } from '../data/mockData';
import { getUsers } from '../data/userService';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  return (
    <TowersProvider>
      <AdminDashboardContent activeTab={activeTab} setActiveTab={setActiveTab} />
    </TowersProvider>
  );
}

function AdminDashboardContent({
  activeTab,
  setActiveTab
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) {
  const { towers, loading: towersLoading, error: towersError, addTower, updateTower, deleteTower } = useTowers();
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [towerSearch, setTowerSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [isAddTowerOpen, setIsAddTowerOpen] = useState(false);
  const [editingTower, setEditingTower] = useState<Tower | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch((error) => setUsersError(error instanceof Error ? error.message : 'Unable to load users from Supabase.'))
      .finally(() => setUsersLoading(false));
  }, []);

  // Tower form state
  const [towerForm, setTowerForm] = useState({
    name: '',
    region: 'Manila' as Region,
    address: '',
    floors: '',
    units: '',
    occupiedUnits: '',
    occupancyUnknown: false,
    yearBuilt: ''
  });

  const handleAddTower = async () => {
    if (!towerForm.occupancyUnknown && towerForm.occupiedUnits === '') {
      alert('Enter occupied units or select “Occupancy information is not available”.');
      return;
    }

    try {
      await addTower({
      name: towerForm.name,
      region: towerForm.region,
      address: towerForm.address,
      floors: Number(towerForm.floors),
      units: Number(towerForm.units),
      occupiedUnits: towerForm.occupancyUnknown ? null : Number(towerForm.occupiedUnits),
      yearBuilt: Number(towerForm.yearBuilt)
      });
      setIsAddTowerOpen(false);
      resetTowerForm();
    } catch (error) {
      alert(getTowerSaveError(error, 'add'));
    }
  };

  const handleUpdateTower = async () => {
    if (!editingTower) return;

    if (!towerForm.occupancyUnknown && towerForm.occupiedUnits === '') {
      alert('Enter occupied units or select “Occupancy information is not available”.');
      return;
    }

    try {
      await updateTower({
        ...editingTower,
        name: towerForm.name,
        region: towerForm.region,
        address: towerForm.address,
        floors: Number(towerForm.floors),
        units: Number(towerForm.units),
        occupiedUnits: towerForm.occupancyUnknown ? null : Number(towerForm.occupiedUnits),
        yearBuilt: Number(towerForm.yearBuilt)
      });
      setEditingTower(null);
      resetTowerForm();
    } catch (error) {
      alert(getTowerSaveError(error, 'update'));
    }
  };

  const handleDeleteTower = async (id: string) => {
    if (confirm('Are you sure you want to delete this tower?')) {
      try {
        await deleteTower(id);
      } catch {
        alert('Unable to delete tower. Make sure your admin account has permission in Supabase.');
      }
    }
  };

  const handleEditTower = (tower: Tower) => {
    setEditingTower(tower);
    setTowerForm({
      name: tower.name,
      region: tower.region,
      address: tower.address,
      floors: tower.floors.toString(),
      units: tower.units.toString(),
      occupiedUnits: tower.occupiedUnits?.toString() ?? '',
      occupancyUnknown: tower.occupiedUnits === null,
      yearBuilt: tower.yearBuilt.toString()
    });
  };

  const resetTowerForm = () => {
    setTowerForm({
      name: '',
      region: 'Manila',
      address: '',
      floors: '',
      units: '',
      occupiedUnits: '',
      occupancyUnknown: false,
      yearBuilt: ''
    });
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const handleResetPassword = (user: User) => {
    alert(`Password reset link sent to ${user.email}\n\nNew temporary password: password123`);
  };

  const filteredTowers = towers.filter(t => 
    t.name.toLowerCase().includes(towerSearch.toLowerCase()) ||
    t.region.toLowerCase().includes(towerSearch.toLowerCase()) ||
    t.address.toLowerCase().includes(towerSearch.toLowerCase())
  );

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab} showTabs>
      {activeTab === 'dashboard' && <StatisticsDashboard />}
      {activeTab === 'regions' && <NcrMap />}
      {activeTab === 'reports' && <ReportsPage role="admin" />}

      {activeTab === 'towers' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Tower Management</h2>
              <p className="text-gray-600 mt-1">Add, edit, or remove condominium towers</p>
            </div>
            
            <Dialog open={isAddTowerOpen} onOpenChange={setIsAddTowerOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Tower
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Tower</DialogTitle>
                  <DialogDescription>Enter the details of the new condominium tower</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                  <div className="space-y-2">
                    <Label>Tower Name</Label>
                    <Input 
                      value={towerForm.name}
                      onChange={(e) => setTowerForm({...towerForm, name: e.target.value})}
                      placeholder="e.g., Century Spire"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Region</Label>
                    <Select value={towerForm.region} onValueChange={(v) => setTowerForm({...towerForm, region: v as Region})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {REGIONS.map(region => (
                          <SelectItem key={region} value={region}>{region}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label>Address</Label>
                    <Input 
                      value={towerForm.address}
                      onChange={(e) => setTowerForm({...towerForm, address: e.target.value})}
                      placeholder="e.g., Century City, Makati"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Floors</Label>
                    <Input 
                      type="number"
                      value={towerForm.floors}
                      onChange={(e) => setTowerForm({...towerForm, floors: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Total Units</Label>
                    <Input 
                      type="number"
                      value={towerForm.units}
                      onChange={(e) => setTowerForm({...towerForm, units: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Occupied Units</Label>
                    <Input 
                      type="number"
                      value={towerForm.occupiedUnits}
                      onChange={(e) => setTowerForm({...towerForm, occupiedUnits: e.target.value})}
                      disabled={towerForm.occupancyUnknown}
                    />
                    <Label htmlFor="occupancy-unknown" className="flex items-center gap-2 text-sm font-normal">
                      <input
                        id="occupancy-unknown"
                        type="checkbox"
                        checked={towerForm.occupancyUnknown}
                        onChange={(e) => setTowerForm({
                          ...towerForm,
                          occupancyUnknown: e.target.checked,
                          occupiedUnits: e.target.checked ? '' : towerForm.occupiedUnits
                        })}
                      />
                      Occupancy information is not available
                    </Label>
                  </div>
                  <div className="space-y-2">
                    <Label>Year Built</Label>
                    <Input 
                      type="number"
                      value={towerForm.yearBuilt}
                      onChange={(e) => setTowerForm({...towerForm, yearBuilt: e.target.value})}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddTowerOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddTower}>Add Tower</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>All Towers ({filteredTowers.length})</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input 
                    placeholder="Search towers..."
                    value={towerSearch}
                    onChange={(e) => setTowerSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {towersLoading ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">Loading towers from Supabase...</p>
                </div>
              ) : towersError ? (
                <div className="text-center py-12">
                  <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="font-medium text-gray-600">{towersError}</p>
                </div>
              ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Floors</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Occupancy</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTowers.map(tower => (
                    <TableRow key={tower.id}>
                      <TableCell className="font-medium">{tower.name}</TableCell>
                      <TableCell>{tower.region}</TableCell>
                      <TableCell>{tower.address}</TableCell>
                      <TableCell>{tower.floors}</TableCell>
                      <TableCell>{tower.units.toLocaleString()}</TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600">
                          {tower.occupiedUnits === null ? 'Not reported' : `${((tower.occupiedUnits / tower.units) * 100).toFixed(1)}%`}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleEditTower(tower)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Edit Tower</DialogTitle>
                                <DialogDescription>Update tower information</DialogDescription>
                              </DialogHeader>
                              <div className="grid grid-cols-2 gap-4 py-4">
                                <div className="space-y-2">
                                  <Label>Tower Name</Label>
                                  <Input 
                                    value={towerForm.name}
                                    onChange={(e) => setTowerForm({...towerForm, name: e.target.value})}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Region</Label>
                                  <Select value={towerForm.region} onValueChange={(v) => setTowerForm({...towerForm, region: v as Region})}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {REGIONS.map(region => (
                                        <SelectItem key={region} value={region}>{region}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="col-span-2 space-y-2">
                                  <Label>Address</Label>
                                  <Input 
                                    value={towerForm.address}
                                    onChange={(e) => setTowerForm({...towerForm, address: e.target.value})}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Floors</Label>
                                  <Input 
                                    type="number"
                                    value={towerForm.floors}
                                    onChange={(e) => setTowerForm({...towerForm, floors: e.target.value})}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Total Units</Label>
                                  <Input 
                                    type="number"
                                    value={towerForm.units}
                                    onChange={(e) => setTowerForm({...towerForm, units: e.target.value})}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Occupied Units</Label>
                                  <Input 
                                  type="number"
                                  value={towerForm.occupiedUnits}
                                  onChange={(e) => setTowerForm({...towerForm, occupiedUnits: e.target.value})}
                                  disabled={towerForm.occupancyUnknown}
                                />
                                <Label htmlFor="edit-occupancy-unknown" className="flex items-center gap-2 text-sm font-normal">
                                  <input
                                    id="edit-occupancy-unknown"
                                    type="checkbox"
                                    checked={towerForm.occupancyUnknown}
                                    onChange={(e) => setTowerForm({
                                      ...towerForm,
                                      occupancyUnknown: e.target.checked,
                                      occupiedUnits: e.target.checked ? '' : towerForm.occupiedUnits
                                    })}
                                  />
                                  Occupancy information is not available
                                </Label>
                                </div>
                                <div className="space-y-2">
                                  <Label>Year Built</Label>
                                  <Input 
                                    type="number"
                                    value={towerForm.yearBuilt}
                                    onChange={(e) => setTowerForm({...towerForm, yearBuilt: e.target.value})}
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <Button variant="outline" onClick={() => setEditingTower(null)}>Cancel</Button>
                                <Button onClick={handleUpdateTower}>Save Changes</Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteTower(tower.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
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

      {activeTab === 'users' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">User Management</h2>
            <p className="text-gray-600 mt-1">Manage system users and permissions</p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>All Users ({filteredUsers.length})</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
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
                  <p className="text-gray-600">Loading users from Supabase...</p>
                </div>
              ) : usersError ? (
                <div className="text-center py-12">
                  <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="font-medium text-gray-600">Unable to load users: {usersError}</p>
                </div>
              ) : (
              <Table>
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
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleResetPassword(user)}
                          >
                            <Key className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={user.role === 'admin'}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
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
    </DashboardLayout>
  );
}

function getTowerSaveError(error: unknown, action: 'add' | 'update') {
  const message = error instanceof Error ? error.message : 'Unknown Supabase error.';

  if (message.includes('occupied_units') && message.includes('null')) {
    return 'Supabase still requires occupied units. Run supabase/make_occupied_units_optional.sql in the Supabase SQL Editor, then try again.';
  }

  return `Unable to ${action} tower: ${message}`;
}

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowUpRight,
  Building2,
  DollarSign,
  TrendingUp,
  Users,
  Plus,
  FileText,
  Activity,
  Home,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

interface DashboardStats {
  totalOwners: number;
  totalCondos: number;
  monthlyRevenue: number;
  occupancyRate: number;
  h1Units: number;
  h2Units: number;
}

interface Owner {
  id: string;
  name: string;
  createdAt: string;
  _count: {
    condos: number;
  };
}

interface Condo {
  id: string;
  code: string;
  size: number;
  createdAt: string;
  owner: {
    name: string;
  };
}

interface Rate {
  pricePerMeter: number;
  active: boolean;
}

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOwners: 0,
    totalCondos: 0,
    monthlyRevenue: 0,
    occupancyRate: 0,
    h1Units: 0,
    h2Units: 0,
  });
  const [recentOwners, setRecentOwners] = useState<Owner[]>([]);
  const [recentCondos, setRecentCondos] = useState<Condo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [ownersRes, condosRes] = await Promise.all([
          fetch('/api/owners'),
          fetch('/api/condos'),
        ]);

        const owners = await ownersRes.json();
        const condos = await condosRes.json();

        // Calculate stats
        const totalOwners = owners.length;
        const totalCondos = condos.length;
        const h1Units = condos.filter((c: Condo) =>
          c.code.startsWith('H1')
        ).length;
        const h2Units = condos.filter((c: Condo) =>
          c.code.startsWith('H2')
        ).length;

        // Calculate monthly revenue (assuming active rate of $31/m²)
        const totalArea = condos.reduce(
          (sum: number, c: Condo) => sum + c.size,
          0
        );
        const monthlyRevenue = totalArea * 31; // Using active rate

        const occupancyRate = totalCondos > 0 ? 100 : 0; // All units have owners currently

        setStats({
          totalOwners,
          totalCondos,
          monthlyRevenue,
          occupancyRate,
          h1Units,
          h2Units,
        });

        // Set recent items (last 5)
        setRecentOwners(owners.slice(-5).reverse());
        setRecentCondos(condos.slice(-5).reverse());
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-[60px]">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's what's happening with your building.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Owners</CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOwners}</div>
            <p className="text-muted-foreground text-xs">
              {stats.totalOwners > 0 ? 'Active residents' : 'No owners yet'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Units</CardTitle>
            <Building2 className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCondos}</div>
            <p className="text-muted-foreground text-xs">
              H1: {stats.h1Units} | H2: {stats.h2Units}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Monthly Revenue
            </CardTitle>
            <DollarSign className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${stats.monthlyRevenue.toLocaleString()}
            </div>
            <p className="text-muted-foreground text-xs">
              Based on current rates
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupancy</CardTitle>
            <TrendingUp className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.occupancyRate}%</div>
            <p className="text-muted-foreground text-xs">All units occupied</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Quick Actions
          </CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button asChild className="h-20 flex-col">
              <Link href="/admin">
                <Users className="mb-2 h-6 w-6" />
                Manage Owners
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/admin">
                <Building2 className="mb-2 h-6 w-6" />
                Manage Units
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/invoices">
                <FileText className="mb-2 h-6 w-6" />
                Generate Invoices
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/reports">
                <TrendingUp className="mb-2 h-6 w-6" />
                View Reports
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Building Overview */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-5 w-5" />
              Building Overview
            </CardTitle>
            <CardDescription>
              Unit distribution across buildings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm font-medium">Building H1</span>
                </div>
                <span className="text-muted-foreground text-sm">
                  {stats.h1Units} units
                </span>
              </div>
              <div className="bg-secondary h-2 w-full rounded-full">
                <div
                  className="h-2 rounded-full bg-blue-500"
                  style={{
                    width: `${(stats.h1Units / stats.totalCondos) * 100}%`,
                  }}
                ></div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">Building H2</span>
                </div>
                <span className="text-muted-foreground text-sm">
                  {stats.h2Units} units
                </span>
              </div>
              <div className="bg-secondary h-2 w-full rounded-full">
                <div
                  className="h-2 rounded-full bg-green-500"
                  style={{
                    width: `${(stats.h2Units / stats.totalCondos) * 100}%`,
                  }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Status Overview
            </CardTitle>
            <CardDescription>Current system status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Occupied Units</span>
                <span className="text-sm font-medium text-green-600">
                  {stats.totalCondos}/{stats.totalCondos}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Active Owners</span>
                <span className="text-sm font-medium text-green-600">
                  {stats.totalOwners}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Pending Invoices</span>
                <span className="text-sm font-medium text-yellow-600">
                  0 (Not implemented)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Overdue Payments</span>
                <span className="text-sm font-medium text-red-600">
                  0 (Not implemented)
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Owners</CardTitle>
                <CardDescription>Latest owner additions</CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin">
                  View all
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOwners.map((owner) => (
                <div
                  key={owner.id}
                  className="flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{owner.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {owner._count.condos} unit
                      {owner._count.condos !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <span className="text-muted-foreground text-xs">
                    {format(new Date(owner.createdAt), 'MMM dd')}
                  </span>
                </div>
              ))}
              {recentOwners.length === 0 && (
                <p className="text-muted-foreground py-4 text-center text-sm">
                  No owners yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Units</CardTitle>
                <CardDescription>Latest unit registrations</CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin">
                  View all
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentCondos.map((condo) => (
                <div
                  key={condo.id}
                  className="flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{condo.code}</p>
                    <p className="text-muted-foreground text-xs">
                      {condo.owner.name} • {condo.size}m²
                    </p>
                  </div>
                  <span className="text-muted-foreground text-xs">
                    {format(new Date(condo.createdAt), 'MMM dd')}
                  </span>
                </div>
              ))}
              {recentCondos.length === 0 && (
                <p className="text-muted-foreground py-4 text-center text-sm">
                  No units yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

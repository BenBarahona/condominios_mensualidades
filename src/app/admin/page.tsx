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
import { Plus, Users, Building2, Edit } from 'lucide-react';
import { OwnerForm } from '@/components/forms/owner-form';
import { CondoForm } from '@/components/forms/condo-form';
import { format } from 'date-fns';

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
    id: string;
    name: string;
  };
  _count: {
    documents: number;
  };
}

export default function AdminPage() {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [condos, setCondos] = useState<Condo[]>([]);
  const [isOwnerFormOpen, setIsOwnerFormOpen] = useState(false);
  const [isCondoFormOpen, setIsCondoFormOpen] = useState(false);
  const [isLoadingOwners, setIsLoadingOwners] = useState(true);
  const [isLoadingCondos, setIsLoadingCondos] = useState(true);
  const [isSubmittingOwner, setIsSubmittingOwner] = useState(false);
  const [isSubmittingCondo, setIsSubmittingCondo] = useState(false);
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);
  const [editingCondo, setEditingCondo] = useState<Condo | null>(null);

  const fetchOwners = async () => {
    try {
      setIsLoadingOwners(true);
      const response = await fetch('/api/owners');
      if (response.ok) {
        const data = await response.json();
        setOwners(data);
      }
    } catch (error) {
      console.error('Error fetching owners:', error);
    } finally {
      setIsLoadingOwners(false);
    }
  };

  const fetchCondos = async () => {
    try {
      setIsLoadingCondos(true);
      const response = await fetch('/api/condos');
      if (response.ok) {
        const data = await response.json();
        setCondos(data);
      }
    } catch (error) {
      console.error('Error fetching condos:', error);
    } finally {
      setIsLoadingCondos(false);
    }
  };

  useEffect(() => {
    fetchOwners();
    fetchCondos();
  }, []);

  const handleOwnerSubmit = async (data: { name: string }) => {
    try {
      setIsSubmittingOwner(true);
      const isEditing = !!editingOwner;
      const url = isEditing ? `/api/owners/${editingOwner.id}` : '/api/owners';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        await fetchOwners();
        setEditingOwner(null);
      } else {
        const error = await response.json();
        console.error(
          `Error ${isEditing ? 'updating' : 'creating'} owner:`,
          error
        );
      }
    } catch (error) {
      console.error('Error submitting owner:', error);
    } finally {
      setIsSubmittingOwner(false);
    }
  };

  const handleCondoSubmit = async (data: {
    code: string;
    size: number;
    ownerId: string;
  }) => {
    try {
      setIsSubmittingCondo(true);
      const isEditing = !!editingCondo;
      const url = isEditing ? `/api/condos/${editingCondo.id}` : '/api/condos';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        await fetchCondos();
        await fetchOwners(); // Refresh owners to update condo count
        setEditingCondo(null);
      } else {
        const error = await response.json();
        console.error(
          `Error ${isEditing ? 'updating' : 'creating'} condo:`,
          error
        );
      }
    } catch (error) {
      console.error('Error submitting condo:', error);
    } finally {
      setIsSubmittingCondo(false);
    }
  };

  return (
    <div className="space-y-12 p-[60px]">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage owners and condos for your building.
        </p>
      </div>

      {/* Owners Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Owners
              </CardTitle>
              <CardDescription>
                Manage building owners and their information
              </CardDescription>
            </div>
            <Button
              onClick={() => {
                setEditingOwner(null);
                setIsOwnerFormOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Owner
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {isLoadingOwners ? (
            <div className="py-4 text-center">Loading owners...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="py-4">Name</TableHead>
                  <TableHead className="py-4">Condos</TableHead>
                  <TableHead className="py-4">Created</TableHead>
                  <TableHead className="w-[100px] py-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {owners.map((owner) => (
                  <TableRow key={owner.id}>
                    <TableCell className="py-4 font-medium">
                      {owner.name}
                    </TableCell>
                    <TableCell className="py-4">
                      {owner._count.condos}
                    </TableCell>
                    <TableCell className="py-4">
                      {format(new Date(owner.createdAt), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell className="py-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingOwner(owner);
                          setIsOwnerFormOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {owners.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-muted-foreground py-8 text-center"
                    >
                      No owners found. Add one to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Condos Section */}
      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Condos
              </CardTitle>
              <CardDescription>
                Manage building units and their ownership
              </CardDescription>
            </div>
            <Button
              onClick={() => {
                setEditingCondo(null);
                setIsCondoFormOpen(true);
              }}
              disabled={owners.length === 0}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Condo
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {isLoadingCondos ? (
            <div className="py-4 text-center">Loading condos...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="py-4">Code</TableHead>
                  <TableHead className="py-4">Owner</TableHead>
                  <TableHead className="py-4">Size (m²)</TableHead>
                  <TableHead className="py-4">Created</TableHead>
                  <TableHead className="w-[100px] py-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {condos.map((condo) => (
                  <TableRow key={condo.id}>
                    <TableCell className="py-4 font-medium">
                      {condo.code}
                    </TableCell>
                    <TableCell className="py-4">{condo.owner.name}</TableCell>
                    <TableCell className="py-4">{condo.size}</TableCell>
                    <TableCell className="py-4">
                      {format(new Date(condo.createdAt), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell className="py-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingCondo(condo);
                          setIsCondoFormOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {condos.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-muted-foreground py-8 text-center"
                    >
                      No condos found. Add one to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Forms */}
      <OwnerForm
        open={isOwnerFormOpen}
        onOpenChange={(open) => {
          setIsOwnerFormOpen(open);
          if (!open) setEditingOwner(null);
        }}
        onSubmit={handleOwnerSubmit}
        isLoading={isSubmittingOwner}
        editOwner={editingOwner}
      />

      <CondoForm
        open={isCondoFormOpen}
        onOpenChange={(open) => {
          setIsCondoFormOpen(open);
          if (!open) setEditingCondo(null);
        }}
        onSubmit={handleCondoSubmit}
        owners={owners}
        isLoading={isSubmittingCondo}
        editCondo={
          editingCondo
            ? {
                id: editingCondo.id,
                code: editingCondo.code,
                size: editingCondo.size,
                ownerId: editingCondo.owner.id,
              }
            : null
        }
      />
    </div>
  );
}

'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DeleteUserButton } from "./delete-user-button"
import { Search, Eye } from "lucide-react"
import Link from 'next/link'
import { Button } from "@/components/ui/button"

// Simple type definition based on database schema
type User = {
    id: string
    full_name: string | null
    role: string | null
    standard: string | null
    division: string | null
    medium: string | null
    is_onboarded: boolean | null
    created_at: string
}

export function UserManagement({ users }: { users: User[] }) {
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [classFilter, setClassFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  // Get unique standards for filter dropdown
  const uniqueStandards = Array.from(new Set(users.map(u => u.standard).filter(Boolean))) as string[]
  
  // Sorting standards naturally (e.g. 5, 6, 10 instead of 10, 5, 6)
  uniqueStandards.sort((a, b) => {
      const numA = parseInt(a.replace(/\D/g, '')) || 0
      const numB = parseInt(b.replace(/\D/g, '')) || 0
      return numA - numB
  })

  // Filter logic
  const filteredUsers = users.filter(user => {
    // 1. Role Filter
    if (roleFilter !== "all" && user.role !== roleFilter) return false
    
    // 2. Class Filter (Only applies if class is selected AND user has a standard)
    // Note: Teachers usually don't have a single 'standard' column populated like students.
    // If we want to filter teachers by class, we'd need to check 'teaching_standards'.
    // For MVP, this filter mainly targets Students.
    if (classFilter !== "all" && user.standard !== classFilter) return false

    // 3. Search Filter
    if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchName = user.full_name?.toLowerCase().includes(query)
        const matchEmail = false // Email is in auth.users, not joined here yet? Oh wait profiles table usually has generic info.
        return matchName
    }

    return true
  })

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Tabs defaultValue="all" onValueChange={setRoleFilter} className="w-full md:w-auto">
            <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="student">Students</TabsTrigger>
                <TabsTrigger value="teacher">Teachers</TabsTrigger>
                <TabsTrigger value="admin">Admins</TabsTrigger>
            </TabsList>
        </Tabs>

        <div className="flex gap-2">
             {/* Class Filter Dropdown */}
            <Select value={classFilter} onValueChange={setClassFilter}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by Class" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {uniqueStandards.map(std => (
                        <SelectItem key={std} value={std}>Class {std}</SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {/* Search Input */}
            <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search name..." 
                    className="pl-8 w-[200px]" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Full Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Standard/Class</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No users found.
                    </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.full_name || "N/A"}</TableCell>
                    <TableCell>
                        <Badge variant={user.role === 'admin' ? 'destructive' : (user.role === 'teacher' ? 'default' : 'secondary')}>
                            {user.role}
                        </Badge>
                    </TableCell>
                    <TableCell>
                        {user.role === 'student' ? `${user.standard || '-'} ${user.division || ''}` : '-'}
                    </TableCell>
                    <TableCell>
                        <Badge variant={user.is_onboarded ? "outline" : "secondary"}>
                            {user.is_onboarded ? "Active" : "Pending"}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-right flex gap-1 justify-end">
                        <Button variant="ghost" size="sm" asChild className="text-blue-500 hover:text-blue-700 hover:bg-blue-50">
                            <Link href={`/dashboard/admin/users/${user.id}`}>
                                <Eye className="h-4 w-4" />
                            </Link>
                        </Button>
                        <DeleteUserButton userId={user.id} />
                    </TableCell>
                    </TableRow>
                ))
              )}
            </TableBody>
          </Table>
      </div>
      <div className="text-xs text-muted-foreground">
        Showing {filteredUsers.length} of {users.length} users
      </div>
    </div>
  )
}

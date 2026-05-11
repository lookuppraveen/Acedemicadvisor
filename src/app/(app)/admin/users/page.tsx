"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Mail,
  MoreHorizontal,
  Search,
  ShieldCheck,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TENANT_USERS, type UserRow } from "@/lib/mocks/admin";
import { cn } from "@/lib/utils";

const ROLE_TONE: Record<UserRow["role"], string> = {
  owner: "bg-brand-teal/12 text-brand-teal",
  advisor: "bg-blue-500/10 text-blue-700",
  recruiter: "bg-fuchsia-500/10 text-fuchsia-700",
  faculty: "bg-emerald-500/10 text-emerald-700",
  it: "bg-amber-500/10 text-amber-700",
  admin: "bg-brand-yellow/30 text-brand-ink",
};

const STATUS_TONE: Record<UserRow["status"], string> = {
  active: "bg-brand-teal/12 text-brand-teal",
  invited: "bg-brand-yellow/30 text-brand-ink",
  deactivated: "bg-muted text-muted-foreground",
};

export default function UsersPage() {
  const [users, setUsers] = useState(TENANT_USERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      if (term && !`${u.name} ${u.email}`.toLowerCase().includes(term))
        return false;
      return true;
    });
  }, [users, search, statusFilter]);

  const updateRole = (id: string, role: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: role as UserRow["role"] } : u)),
    );
  };

  const counts = {
    total: users.length,
    active: users.filter((u) => u.status === "active").length,
    invited: users.filter((u) => u.status === "invited").length,
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users &amp; roles</h1>
          <p className="text-sm text-muted-foreground">
            {counts.total} users · {counts.active} active · {counts.invited} pending
          </p>
        </div>
        <Button variant="primary" className="gap-2">
          <UserPlus className="size-4" />
          Invite user
        </Button>
      </header>

      <Card className="flex flex-wrap items-center gap-2 p-4">
        <div className="relative flex-1 min-w-55">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users…"
            className="h-9 pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v ?? "all")}
        >
          <SelectTrigger className="h-9 w-45">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="invited">Invited</SelectItem>
            <SelectItem value="deactivated">Deactivated</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="max-h-160 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  User
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Role
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  SSO
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Last active
                </TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id} className="hover:bg-muted/40">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-lg text-xs font-semibold"
                        style={{
                          backgroundColor: `oklch(0.93 0.04 ${u.hue})`,
                          color: `oklch(0.32 0.06 ${u.hue})`,
                        }}
                      >
                        {u.initials}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{u.name}</span>
                        <span className="text-[11px] text-muted-foreground">
                          {u.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium capitalize",
                          ROLE_TONE[u.role],
                        )}
                      >
                        {u.role === "owner" && (
                          <ShieldCheck className="mr-1 size-3" />
                        )}
                        {u.role}
                      </span>
                      {u.role !== "owner" && (
                        <Select
                          value={u.role}
                          onValueChange={(v) => updateRole(u.id, v ?? u.role)}
                        >
                          <SelectTrigger className="h-7 w-[110px] text-[11px]" size="sm">
                            <SelectValue placeholder="Change" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="advisor">Advisor</SelectItem>
                            <SelectItem value="recruiter">Recruiter</SelectItem>
                            <SelectItem value="faculty">Faculty</SelectItem>
                            <SelectItem value="it">IT</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Badge variant="secondary" className="bg-muted">
                      {u.ssoMethod}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <span
                      className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium capitalize",
                        STATUS_TONE[u.status],
                      )}
                    >
                      {u.status === "active" && (
                        <CheckCircle2 className="mr-1 size-3" />
                      )}
                      {u.status}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                    {u.lastActive}
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {u.status === "invited" && (
                        <Button variant="ghost" size="icon-sm" title="Resend invite">
                          <Mail className="size-3.5 text-muted-foreground" />
                        </Button>
                      )}
                      {u.status === "active" && u.role !== "owner" && (
                        <Button variant="ghost" size="icon-sm" title="Deactivate">
                          <UserMinus className="size-3.5 text-muted-foreground" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`More actions for ${u.name}`}
                      >
                        <MoreHorizontal className="size-3.5 text-muted-foreground" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

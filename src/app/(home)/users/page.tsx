"use client";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  EmptyTableRow,
  LoadingTableRow,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchUsers, updateUserStatus } from "@/services/user.service";
import { UserListResponse } from "@/types/user";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

function useDebounce<T>(value: T, delay = 500): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export default function Page() {
  const [users, setUsers] = useState<UserListResponse[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(50);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, size, search: debouncedSearch || undefined };
      const data = await fetchUsers(params);
      setUsers(data.content);
      setTotalPages(data.totalPages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, size, debouncedSearch]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function updateStatus(userId: string, status: string) {
    setUsers((prev) =>
      prev.map((u) =>
        u.userId === userId ? { ...u, active: status === "ACTIVE" } : u,
      ),
    );

    try {
      await updateUserStatus(userId, status);
    } catch {
      loadUsers();
    }
  }

  return (
    <div className="flex flex-col p-4 h-screen">
      {/* Filters */}
      <Card className="h-full flex flex-1 flex-col ">
        <CardHeader className="shrink-0">
          <div className="w-full justify-between flex">
            <CardTitle className="text-lg">Users</CardTitle>
            <Link href="/users/add">
              <Button className="mr-2" size="sm">
                Add User
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="mb-4 shrink-0 flex justify-between">
            <Input
              placeholder="Search by name, email or role..."
              value={search}
              onChange={(e) => {
                const value = e.target.value;
                setPage(0); // reset pagination on search
                setSearch(value);
              }}
              className="max-w-sm"
            />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[25%]">Name</TableHead>
                <TableHead className="w-[30%]">Email</TableHead>
                <TableHead className="w-[20%]">Role</TableHead>
                <TableHead className="text-center w-[20%]">Status</TableHead>
                <TableHead className="w-[5%]">
                  <div className="flex justify-items-center">Action</div>
                </TableHead>
              </TableRow>
            </TableHeader>

            {/* Extracted table rows rendering logic */}
            {(() => {
              let tableRows;
              if (loading) {
                tableRows = <LoadingTableRow colSpan={5} />;
              } else if (users?.length === 0) {
                tableRows = <EmptyTableRow colSpan={5} message="No users found" />;
              } else {
                tableRows = users?.map((user) => (
                  <TableRow key={user.userId}>
                    <TableCell>
                      {user.firstName} {user.lastName}
                    </TableCell>

                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.roleName}</TableCell>

                    <TableCell>
                      <div className="flex justify-center">
                        <ButtonGroup>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              updateStatus(user.userId, "ACTIVE");
                            }}
                            className={
                              user.active
                                ? "bg-green-100 text-green-700 hover:bg-green-100"
                                : ""
                            }
                          >
                            Active
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              updateStatus(user.userId, "INACTIVE");
                            }}
                            className={
                              !user.active
                                ? "bg-red-100 text-red-700 hover:bg-red-100"
                                : ""
                            }
                          >
                            Inactive
                          </Button>
                        </ButtonGroup>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-items-center">
                        <Link href={`users/${user.userId}`}>
                          <Button
                            className="ml-auto"
                            size="sm"
                            variant="outline"
                          >
                            Edit
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ));
              }
              return <TableBody>{tableRows}</TableBody>;
            })()}
          </Table>
          {/* Pagination */}
          <Pagination
            onPageChange={setPage}
            totalPages={totalPages}
            page={page}
          ></Pagination>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Users, Trash2, ShieldAlert } from "lucide-react";
import { getAllUsersAsAdmin, deleteUserAsAdmin } from "@/app/actions/admin";

type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  username: string | null;
  roll_no: string | null;
  hostel: string | null;
  phone: string | null;
  role: string;
  created_at: string;
};

export default function AdminDashboard() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await getAllUsersAsAdmin();
      if (data) setUsers(data);
    } catch (err: unknown) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (
      !confirm(
        `Are you sure you want to completely delete ${name}? This will remove their account, profile, posts, items, and reports forever.`
      )
    ) {
      return;
    }
    try {
      await deleteUserAsAdmin(id);
      await loadUsers();
    } catch (err: unknown) {
      alert("Failed to delete user: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pb-20">
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-rose-500" />
          Admin Dashboard
        </h1>
        <p className="text-slate-500 font-medium mt-1">
          Manage users and campus visitors. Delete accounts that violate guidelines.
        </p>
      </div>

      <div className="card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-5 h-5 text-accent" />
          <h2 className="font-bold text-lg text-slate-900">All Users ({users.length})</h2>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 bg-slate-50 animate-pulse rounded-xl border border-slate-100" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="pb-3 pr-4 font-bold">User</th>
                  <th className="pb-3 px-4 font-bold">Roll No</th>
                  <th className="pb-3 px-4 font-bold">Hostel</th>
                  <th className="pb-3 px-4 font-bold">Joined</th>
                  <th className="pb-3 pl-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 pr-4">
                      <p className="font-bold text-slate-900 truncate max-w-[200px]">
                        {user.full_name ?? "Student"}
                        {user.username && <span className="text-slate-400 font-semibold"> @{user.username}</span>}
                      </p>
                      <p className="text-xs text-slate-500 font-medium truncate max-w-[200px]">{user.email}</p>
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-700">
                      {user.roll_no?.toUpperCase() || <span className="text-slate-300 font-medium">—</span>}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-500">
                      {user.hostel || <span className="text-slate-300 font-medium">—</span>}
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold text-slate-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 pl-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(user.id, user.full_name || user.email)}
                        className="btn btn-danger px-3 py-1.5 text-xs shadow-sm hover:shadow transition"
                        title="Delete User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

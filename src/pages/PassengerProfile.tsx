import { AppShell } from '@/components/layout';
import { useAuth } from '@/lib/auth';

export default function PassengerProfile() {
  const { user } = useAuth();
  return <AppShell title="Profile">
    <div className="max-w-2xl rounded-2xl border border-[#e6e0d3] bg-white p-6 shadow-sm">
      <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Account</p>
      <h2 className="mt-1 font-display text-2xl font-bold">Your profile</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 text-sm">
        <div className="rounded-xl bg-[#faf8f3] p-4"><p className="text-xs font-bold text-[#6a7880]">Name</p><p className="mt-1 font-semibold">{user?.name}</p></div>
        <div className="rounded-xl bg-[#faf8f3] p-4"><p className="text-xs font-bold text-[#6a7880]">Email</p><p className="mt-1 font-semibold">{user?.email}</p></div>
        <div className="rounded-xl bg-[#faf8f3] p-4"><p className="text-xs font-bold text-[#6a7880]">Phone</p><p className="mt-1 font-semibold">{user?.phone || '-'}</p></div>
        <div className="rounded-xl bg-[#faf8f3] p-4"><p className="text-xs font-bold text-[#6a7880]">Role</p><p className="mt-1 font-semibold capitalize">{user?.role}</p></div>
      </div>
      <p className="mt-6 text-xs text-[#6a7880]">Need to book for someone else? Use the "Book on behalf of another person" option on the booking page.</p>
    </div>
  </AppShell>;
}

import { AdminStore } from '@/components/admin/AdminStore'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminStore>{children}</AdminStore>
}

import { AdminStore } from '@/components/admin/AdminStore'

// TODO: put this route behind auth (the Streamlit app used an admin password in secrets.toml).
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminStore>{children}</AdminStore>
}

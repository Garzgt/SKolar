import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import AdminSidebar from "./_components/AdminSidebar";
import styles from "./layout.module.css";

export default async function AdminLayout({ children }) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, role")
    .eq("id", user.id)
    .single();

  return (
    <div className={styles.shell}>
      <AdminSidebar name={profile?.first_name} role={profile?.role} />
      <main className={styles.content}>{children}</main>
    </div>
  );
}

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import ScholarSidebar from "./_components/ScholarSidebar";
import styles from "./layout.module.css";

export default async function ScholarLayout({ children }) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name")
    .eq("id", user.id)
    .single();

  return (
    <div className={styles.shell}>
      <ScholarSidebar name={profile?.first_name} />
      <main className={styles.content}>{children}</main>
    </div>
  );
}

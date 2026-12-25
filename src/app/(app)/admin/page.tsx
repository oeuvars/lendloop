import { redirect } from "next/navigation";
import { APP_ROUTES } from "@/lib/routes/constants";

export default function AdminPage() {
	redirect(APP_ROUTES.ADMIN_LOANS);
}

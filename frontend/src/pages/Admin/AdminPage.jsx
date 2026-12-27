import { ShieldCheck } from "lucide-react";

import Card from "../../components/common/Card";
import { useAuth } from "../../hooks/useAuth";

export default function AdminPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-slate-400">
          Welcome, {user.name}
        </p>
      </div>

      <Card
        title="Match Administration"
        icon={ShieldCheck}
      >
        <p className="text-sm text-slate-400">
          Match simulation controls will appear here.
        </p>
      </Card>

    </div>
  );
}

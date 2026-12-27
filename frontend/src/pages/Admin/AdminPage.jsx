
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ShieldCheck,
  Server,
  Radio,
  Layers,
  Activity,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";
import api from "../../services/api";
import { matchService } from "../../services/matchService";

import AdminStatCard from "../../components/admin/AdminStatCard";
import AdminMatchOverview from "../../components/admin/AdminMatchOverview";
import SimulatorControls from "../../components/admin/SimulatorControls";


const MATCH_ID = "demo";


export default function AdminPage() {

  const { user } = useAuth();

  const [match, setMatch] = useState(null);
  const [apiStatus, setApiStatus] = useState("Checking");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [lastDelivery, setLastDelivery] = useState(null);
  const [error, setError] = useState("");

  const mountedRef = useRef(false);
  const requestRef = useRef(false);


  async function loadDashboard() {

    if (requestRef.current) {
      return;
    }

    requestRef.current = true;

    if (mountedRef.current) {
      setRefreshing(true);
    }

    try {

      const [healthResult, matchResult] =
        await Promise.allSettled([
          api.get("/health"),
          matchService.getMatches(),
        ]);

      if (!mountedRef.current) {
        return;
      }

      setApiStatus(
        healthResult.status === "fulfilled" &&
        healthResult.value.data.status === "ok"
          ? "Operational"
          : "Unavailable"
      );

      if (matchResult.status === "rejected") {
        throw matchResult.reason;
      }

      const data = matchResult.value;

      const matches = Array.isArray(data)
        ? data
        : data.matches;

      if (!Array.isArray(matches)) {
        throw new Error("Invalid match response");
      }

      const activeMatch = matches.find(
        (item) => item.id === MATCH_ID
      );

      if (!activeMatch) {
        throw new Error("Demo match not found");
      }

      setMatch((previous) => {
        if (
          previous &&
          previous.last_seq > activeMatch.last_seq
        ) {
          return previous;
        }

        return activeMatch;
      });

      setError("");

    } catch (err) {

      if (mountedRef.current) {
        setError(
          "Unable to load match information. Please try again."
        );
      }

    } finally {

      requestRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }

    }
  }


  useEffect(() => {

    mountedRef.current = true;

    loadDashboard();

    const interval = setInterval(
      loadDashboard,
      5000
    );

    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };

  }, []);


  async function handleSimulate() {

    if (isSimulating || !match) {
      return;
    }

    setIsSimulating(true);

    try {

      const result =
        await matchService.simulateBall(MATCH_ID);

      const delivery = result.ball ?? result;

      setLastDelivery(delivery);

      if (result.scoreboard) {

        setMatch((previous) => {

          if (
            previous &&
            previous.last_seq > result.scoreboard.last_seq
          ) {
            return previous;
          }

          return result.scoreboard;

        });

      }

      toast.success("Delivery generated successfully");

      await loadDashboard();

    } catch (err) {

      const detail = err.response?.data?.detail;

      toast.error(
        typeof detail === "string"
          ? detail
          : "Unable to generate delivery"
      );

    } finally {

      setIsSimulating(false);

    }

  }


  if (loading) {

    return (
      <div
        role="status"
        className="flex min-h-[60vh] items-center justify-center gap-3 text-slate-400"
      >
        <LoaderCircle
          className="animate-spin text-emerald-400"
          size={26}
        />

        Loading admin dashboard...
      </div>
    );

  }


  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">

      {/* Dashboard heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-400">
            <ShieldCheck size={18} />
            Administrator Access
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Welcome, {user?.name}. Monitor and manage
            the live cricket match.
          </p>

        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>


      {/* Error state */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <AlertCircle size={20} className="shrink-0" />
          {error}
        </div>
      )}


      {/* System statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <AdminStatCard
          icon={Server}
          label="API Status"
          value={apiStatus}
          description="Backend health endpoint"
          valueClass={
            apiStatus === "Operational"
              ? "text-emerald-400"
              : "text-red-400"
          }
        />

        <AdminStatCard
          icon={Radio}
          label="Match Status"
          value={match?.status ?? "Unknown"}
          description="Demo match"
          valueClass="capitalize text-emerald-400"
        />

        <AdminStatCard
          icon={Layers}
          label="Current Innings"
          value={match?.innings ?? "—"}
          description="Continuous match simulation"
        />

        <AdminStatCard
          icon={Activity}
          label="Latest Sequence"
          value={
            match
              ? `#${match.last_seq}`
              : "—"
          }
          description="Latest recorded delivery"
        />

      </div>


      {/* Match and simulator */}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

        <div className="min-w-0 lg:col-span-2">
          <AdminMatchOverview match={match} />
        </div>

        <SimulatorControls
          onSimulate={handleSimulate}
          isSimulating={isSimulating}
          disabled={!match || Boolean(error)}
          lastDelivery={lastDelivery}
        />

      </div>


      {/* Dashboard information */}

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">

        <h2 className="mb-3 font-semibold">
          System Information
        </h2>

        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">

          <div>
            <p className="text-slate-500">
              Match ID
            </p>

            <p className="mt-1 font-medium">
              {MATCH_ID}
            </p>
          </div>

          <div>
            <p className="text-slate-500">
              Dashboard refresh interval
            </p>

            <p className="mt-1 font-medium">
              5 seconds
            </p>
          </div>

          <div>
            <p className="text-slate-500">
              Access level
            </p>

            <p className="mt-1 font-medium text-emerald-400">
              Administrator
            </p>
          </div>

        </div>

      </section>

    </div>
  );
}

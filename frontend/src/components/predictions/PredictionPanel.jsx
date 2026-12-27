import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Target,
  CheckCircle2,
  Lock,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import Card from "../common/Card";

import { useAuth } from "../../hooks/useAuth";

import {
  predictionService,
} from "../../services/predictionService";

import {
  getPredictionTarget,
} from "../../utils/predictionUtils";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

const buckets = [
  {
    value: "0-5",
    label: "Low",
  },
  {
    value: "6-10",
    label: "Medium",
  },
  {
    value: "11+",
    label: "High",
  },
];

export default function PredictionPanel({
  match,
  balls,
  status,
}) {
  const {
    user,
    isAuthenticated,
    isAdmin,
  } = useAuth();

  const [selected, setSelected] = useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [predictions, setPredictions] =
    useState({});

  const [error, setError] = useState("");

  const target = getPredictionTarget(
    match,
    balls
  );

  if (!target) return null;

  const targetKey =
    `${user?.id}:${match.id}:` +
    `${target.innings}:${target.over}`;

  const submitted = predictions[targetKey];

  const connected = status === "connected";

  async function handleSubmit() {
    if (
      !selected ||
      submitting ||
      submitted ||
      !connected ||
      !isAuthenticated ||
      isAdmin
    ) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const result =
        await predictionService.submitPrediction(
          match.id,
          {
            innings: target.innings,
            over: target.over,
            bucket: selected,
          }
        );

      setPredictions((previous) => ({
        ...previous,
        [targetKey]: result,
      }));

      setSelected("");

      toast.success(
        "Prediction submitted successfully!"
      );

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card
      title="Predict & Earn Points"
      icon={Target}
    >

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

        <span className="text-xs text-slate-400">
          Innings {target.innings} · Over {target.over}
        </span>

        <span
          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
            connected && !submitted
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-amber-500/10 text-amber-400"
          }`}
        >
          {submitted
            ? "SUBMITTED"
            : connected
              ? "OPEN"
              : "OFFLINE"}
        </span>

      </div>

      <h3 className="mb-4 text-sm font-semibold">
        How many runs in the next over?
      </h3>

      <div
        role="group"
        aria-label="Prediction run buckets"
        className="grid grid-cols-3 gap-2"
      >

        {buckets.map((bucket) => {
          const active =
            (submitted?.bucket || selected) ===
            bucket.value;

          return (
            <button
              key={bucket.value}
              type="button"
              aria-pressed={active}
              disabled={
                submitting ||
                Boolean(submitted) ||
                !isAuthenticated ||
                isAdmin ||
                !connected
              }
              onClick={() => {
                setSelected(bucket.value);
                setError("");
              }}
              className={`rounded-xl border px-2 py-4 text-center transition disabled:cursor-not-allowed ${
                active
                  ? "border-emerald-500 bg-emerald-500/10"
                  : "border-slate-700 bg-slate-950 hover:border-slate-500"
              }`}
            >

              <p className={`text-xl font-bold ${
                active
                  ? "text-emerald-400"
                  : "text-slate-200"
              }`}>
                {bucket.value}
              </p>

              <p className="text-xs text-slate-400">
                Runs
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {bucket.label}
              </p>

            </button>
          );
        })}

      </div>

      {!isAuthenticated ? (

        <Link
          to="/login"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-semibold hover:bg-emerald-500"
        >
          <Lock size={15} />
          Sign in to predict
        </Link>

      ) : isAdmin ? (

        <p className="mt-4 text-center text-xs text-slate-400">
          Predictions are available to fan accounts only.
        </p>

      ) : submitted ? (

        <div
          role="status"
          className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400"
        >
          <CheckCircle2 size={17} />
          Prediction submitted
        </div>

      ) : (

        <button
          type="button"
          onClick={handleSubmit}
          disabled={
            !selected ||
            submitting ||
            !connected
          }
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-semibold transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting && (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          )}

          {submitting
            ? "Submitting..."
            : "Submit prediction"}

        </button>

      )}

      {error && (
        <p
          role="alert"
          className="mt-3 break-words text-sm text-red-400"
        >
          {error}
        </p>
      )}

      <div className="mt-5 space-y-3 border-t border-slate-800 pt-4">

        <div className="flex justify-between text-xs">
          <span className="text-slate-400">
            Correct bucket
          </span>

          <span className="font-semibold text-emerald-400">
            +10 points
          </span>
        </div>

        <div className="flex justify-between text-xs">
          <span className="text-slate-400">
            Adjacent bucket
          </span>

          <span className="font-semibold text-amber-400">
            +3 points
          </span>
        </div>

        <div className="flex justify-between text-xs">
          <span className="text-slate-400">
            Incorrect bucket
          </span>

          <span className="text-slate-500">
            0 points
          </span>
        </div>

      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        One prediction per fan per over.
        Predictions lock when the over begins.
      </p>

    </Card>
  );
}

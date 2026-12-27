const questions = [
  "What is the current score?",
  "Who is the top scorer?",
  "What is the current run rate?",
  "How many wickets have fallen?",
  "How many fours have been hit?",
  "How many sixes have been hit?",
  "What happened on the last ball?",
  "How many extras have been scored?",
];

export default function SuggestedQuestions({
  onSelect,
  disabled,
}) {
  return (
    <div className="space-y-3">

      <p className="text-xs font-medium text-slate-400">
        Suggested questions
      </p>

      <div className="flex flex-wrap gap-2">

        {questions.map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(question)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-left text-xs text-slate-300 transition hover:border-violet-500/50 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {question}
          </button>
        ))}

      </div>

    </div>
  );
}

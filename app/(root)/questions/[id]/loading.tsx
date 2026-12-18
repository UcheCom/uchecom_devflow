export default function QuestionLoading() {
  return (
    <div role="status" className="space-y-5 motion-safe:animate-pulse">
      <span className="sr-only">Loading question…</span>
      <div className="background-light700_dark400 h-5 w-32 rounded" />
      <div className="background-light700_dark400 h-8 w-4/5 rounded" />
      <div className="background-light700_dark400 h-4 w-1/3 rounded" />
      <div className="space-y-3 pt-3">
        <div className="background-light700_dark400 h-4 rounded" />
        <div className="background-light700_dark400 h-4 w-5/6 rounded" />
      </div>
    </div>
  );
}

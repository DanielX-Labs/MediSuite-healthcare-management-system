export default function Loading() {
  return <div className="animate-pulse space-y-6" aria-label="Loading page"><div className="h-44 rounded-[2rem] bg-slate-200" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0,1,2,3].map(item => <div key={item} className="h-32 rounded-3xl bg-white ring-1 ring-slate-200" />)}</div><div className="h-80 rounded-[2rem] bg-white ring-1 ring-slate-200" /></div>;
}

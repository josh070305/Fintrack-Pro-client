export const Loader = () => {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-500"></div>
        <div>
          <p className="font-medium text-slate-900">Loading workspace</p>
          <p className="text-sm text-slate-500">Crunching your latest numbers...</p>
        </div>
      </div>
    </div>
  );
};

export default Loader;

import React from 'react';

function Bone({ className = '' }) {
  return <div aria-hidden="true" className={`skeleton-block rounded-lg ${className}`} />;
}

export function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading profile">
      <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Bone className="w-14 h-14 rounded-2xl shrink-0" />
          <div className="flex flex-col gap-2">
            <Bone className="h-5 w-44" />
            <Bone className="h-3.5 w-60" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Bone className="h-8 w-24 rounded-xl" />
          <Bone className="h-8 w-28 rounded-xl" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Bone className="h-5 w-32" />
          <Bone className="h-9 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((k) => (
            <div key={k} className="glass-card rounded-2xl p-4 flex flex-col gap-3">
              <Bone className="h-36 w-full rounded-xl" />
              <Bone className="h-4 w-32" />
              <div className="flex gap-2">
                <Bone className="h-5 w-20 rounded-md" />
                <Bone className="h-5 w-24 rounded-md" />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Bone className="h-8 w-full rounded-lg" />
                <Bone className="h-8 w-full rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
        <Bone className="h-5 w-40" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className="flex flex-col gap-2.5">
              <Bone className="h-3.5 w-28" />
              <div className="flex flex-wrap gap-2">
                <Bone className="h-7 w-16 rounded-md" />
                <Bone className="h-7 w-20 rounded-md" />
                <Bone className="h-7 w-14 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AtsResultSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading ATS results">
      <div className="glass-card rounded-2xl p-6 flex flex-col lg:flex-row items-start lg:items-center gap-6">
        <Bone className="w-28 h-28 rounded-full shrink-0" />
        <div className="flex-1 w-full flex flex-col gap-3">
          <Bone className="h-5 w-56" />
          <Bone className="h-3.5 w-72" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[1, 2, 3, 4].map((k) => (
              <div key={k} className="flex flex-col gap-1.5">
                <div className="flex justify-between">
                  <Bone className="h-3 w-28" />
                  <Bone className="h-3 w-10" />
                </div>
                <Bone className="h-2 w-full rounded-[3px]" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex gap-2">
          <Bone className="h-8 w-16 rounded-lg" />
          <Bone className="h-8 w-24 rounded-lg" />
          <Bone className="h-8 w-28 rounded-lg" />
        </div>
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <div key={k} className="grid grid-cols-12 gap-3 py-2">
            <Bone className="h-4 col-span-3" />
            <Bone className="h-4 col-span-3" />
            <Bone className="h-4 col-span-2" />
            <Bone className="h-4 col-span-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EnhancerResultSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading enhancement results">
      <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
        <Bone className="h-4 w-48" />
        <div className="flex flex-wrap gap-2">
          <Bone className="h-8 w-28 rounded-lg" />
          <Bone className="h-8 w-32 rounded-lg" />
          <Bone className="h-8 w-24 rounded-lg" />
        </div>
      </div>
      {[1, 2, 3].map((k) => (
        <div key={k} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex justify-between">
            <Bone className="h-4 w-24" />
            <Bone className="h-7 w-28 rounded-lg" />
          </div>
          <Bone className="h-4 w-4/5" />
          <Bone className="h-12 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export function LatexEditorSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" aria-busy="true" aria-label="Loading LaTeX editor">
      <div className="lg:col-span-8 glass-card rounded-2xl p-5 flex flex-col gap-3 min-h-[540px]">
        <div className="flex justify-between pb-3 border-b border-white/[0.06]">
          <Bone className="h-4 w-32" />
          <Bone className="h-4 w-20" />
        </div>
        {Array.from({ length: 14 }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <Bone className="h-3.5 w-6 shrink-0" />
            <Bone
              className={`h-3.5 ${idx % 3 === 0 ? 'w-3/4' : idx % 3 === 1 ? 'w-5/6' : 'w-1/2'}`}
            />
          </div>
        ))}
      </div>
      <div className="lg:col-span-4 glass-card rounded-2xl p-5 flex flex-col gap-4">
        <Bone className="h-9 w-full rounded-xl" />
        <Bone className="h-24 w-full rounded-xl" />
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5].map((k) => (
            <Bone key={k} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function RoastResultSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading roast report">
      <div className="glass-card rounded-2xl p-6 flex flex-col gap-3">
        <Bone className="h-6 w-3/4" />
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-5/6" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((k) => (
          <div key={k} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
            <Bone className="h-4 w-24" />
            <Bone className="h-14 w-full rounded-xl" />
            <Bone className="h-4 w-full" />
            <Bone className="h-8 w-28 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function HistoryListSkeleton() {
  return (
    <div className="flex flex-col gap-2.5" aria-busy="true" aria-label="Loading history">
      {[1, 2, 3, 4, 5].map((k) => (
        <div
          key={k}
          className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <Bone className="w-10 h-12 rounded-lg shrink-0" />
            <div className="flex flex-col gap-2 flex-1">
              <Bone className="h-4 w-44" />
              <Bone className="h-3 w-28" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Bone className="h-5 w-20 rounded-md" />
            <Bone className="h-4 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function JudulAdmin({ judul, keterangan, aksi }: { judul: string; keterangan?: React.ReactNode; aksi?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="type-h1">{judul}</h1>
        {keterangan ? <p className="mt-1 text-text-muted">{keterangan}</p> : null}
      </div>
      {aksi ? <div className="flex flex-wrap gap-2">{aksi}</div> : null}
    </div>
  );
}

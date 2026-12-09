export default function PagePlaceholder({ title, description }) {
  return (
    <section className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center">
      <h2 className="text-xl font-semibold text-stone-900">{title}</h2>
      <p className="mt-2 text-sm text-stone-600">{description}</p>
      <span className="mt-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
        À venir
      </span>
    </section>
  );
}

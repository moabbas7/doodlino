import { Count } from "@/components/Count";
import type { PropGroup } from "@/lib/content";

/** One table per group of props. On small screens each table scrolls inside its own box, the page never does. */
export function PropsTable({ groups }: { groups: PropGroup[] }) {
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  if (!total) return null;
  return (
    <section aria-labelledby="props">
      <h2 id="props" className="type-head text-[1.375rem]">Props<Count n={total} noun="props" /></h2>
      <div className="mt-3 space-y-8">
        {groups.map((g, i) => {
          const label = g.component ? `Props of ${g.component}` : "Props";
          return (
            <div key={g.component || i}>
              {g.component && <h3 className="mb-1 mt-4 font-mono text-[0.875rem] font-semibold">{`<${g.component}>`}</h3>}
              <div className="overflow-x-auto" tabIndex={0} role="group" aria-label={`${label}, table`}>
                <table className="w-full min-w-[34rem] table-fixed border-collapse text-left text-[0.875rem]">
                  <caption className="sr-only">{label}</caption>
                  <thead>
                    <tr className="border-b border-line text-left text-soft">
                      <th scope="col" className="text-left w-[48%] py-2.5 pr-6 font-normal">Name</th>
                      <th scope="col" className="text-left w-[32%] py-2.5 pr-6 font-normal">Type</th>
                      <th scope="col" className="text-left w-[20%] py-2.5 font-normal">Default</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.rows.map((r) => {
                      const literal = /^["'`\d\[{(-]|^(true|false|null|undefined)$/.test(r.default);
                      return (
                        <tr key={r.name} className="border-b border-line align-top last:border-0">
                          <th scope="row" className="py-3.5 pr-6 text-left font-normal">
                            <code className="font-mono text-[0.8125rem] font-semibold">{r.name}</code>
                            {r.description && <p className="mt-1 leading-relaxed text-soft">{r.description}</p>}
                          </th>
                          <td className="break-words py-3.5 pr-6 font-mono text-[0.75rem] leading-relaxed text-soft">{r.type || "-"}</td>
                          <td className={`break-words py-3.5 leading-relaxed ${literal ? "font-mono text-[0.75rem] text-ink" : "text-soft"}`}>{r.default || "-"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {g.note && <p className="mt-2 text-[0.875rem] text-soft">{g.note}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

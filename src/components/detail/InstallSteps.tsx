import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";

const step = "text-[0.9375rem] text-soft";
const mono = "rounded-md bg-panel px-1.5 py-0.5 font-mono text-[0.8125rem] text-ink";

function Line({ text, what, label }: { text: string; what: string; label: string }) {
  return (
    <div className="mt-2.5 flex items-center gap-2 rounded-[14px] bg-panel py-1.5 pl-4 pr-1.5">
      <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-1.5 font-mono text-[0.8125rem]" tabIndex={0} role="group" aria-label={label}>{text}</div>
      <CopyButton text={text} label="Copy" what={what} className="btn btn-plain !h-9 min-w-[5.5rem] shrink-0 !px-3 !text-[0.8125rem] hover:!bg-raised" />
    </div>
  );
}

/** The three steps to add a component by hand, with a copy button for the command and the import line. */
export function InstallSteps({ install, importLine, fileCount }: { install: string; importLine: string; fileCount: number }) {
  return (
    <section aria-labelledby="installation">
      <h2 id="installation" className="type-head text-[1.375rem]">Installation</h2>
      <ol className="mt-4 space-y-5">
        <li>
          {install ? (
            <>
              <p className={step}>1. Install the dependencies</p>
              <Line text={install} what="Command" label="Install command" />
            </>
          ) : (
            <p className={step}>1. Nothing to install. This one needs no extra packages.</p>
          )}
        </li>
        <li>
          <p className={step}>
            2. {fileCount > 1 ? `Copy the ${fileCount} files from the Code tab into your project. Each one shows its path, most go in ` : "Copy the file from the Code tab into "}
            <code className={mono}>components/ui</code>
          </p>
        </li>
        <li>
          <p className={step}>3. Import it, then use it like <code className={mono}>demo.tsx</code></p>
          <Line text={importLine} what="Import line" label="Import line" />
        </li>
      </ol>
      <p className={`${step} mt-5 leading-relaxed`}>
        Or press <strong className="font-semibold text-ink">Copy prompt</strong> and paste it into Claude, Cursor, v0 or any AI editor. It carries every file and the install steps, so the robot does the chores.
      </p>
      <p className={`${step} mt-3 leading-relaxed`}>
        New project, or something looks wrong? <Link href="/guide/" className="font-medium text-ink underline underline-offset-4">Read the setup guide</Link>.
      </p>
    </section>
  );
}

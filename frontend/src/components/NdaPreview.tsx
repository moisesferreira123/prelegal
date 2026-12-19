import type { NdaDocumentModel, NdaPartyDocument } from "@/lib/nda-types";

interface NdaPreviewProps {
  model: NdaDocumentModel;
}

function PartyColumn({
  partyNumber,
  party,
}: {
  partyNumber: 1 | 2;
  party: NdaPartyDocument;
}) {
  return (
    <div className="flex flex-col gap-1 text-xs">
      <h4 className="text-sm font-semibold text-slate-900">
        PARTY {partyNumber}
      </h4>
      <p>
        <span className="font-semibold">Signature:</span> {party.signature}
      </p>
      <p>
        <span className="font-semibold">Print Name:</span> {party.printName}
      </p>
      <p>
        <span className="font-semibold">Title:</span> {party.title}
      </p>
      <p>
        <span className="font-semibold">Company:</span> {party.company}
      </p>
      <p>
        <span className="font-semibold">Notice Address:</span>{" "}
        {party.noticeAddress}
      </p>
      <p>
        <span className="font-semibold">Date:</span> {party.date}
      </p>
    </div>
  );
}

export function NdaPreview({ model }: NdaPreviewProps) {
  const { coverPage, standardTerms } = model;

  return (
    <article
      data-testid="nda-preview"
      className="flex flex-col gap-6 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-800 shadow-sm"
    >
      <header className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">{coverPage.heading}</h2>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Cover Page
        </p>
        <p className="text-xs leading-relaxed text-slate-600">
          {coverPage.intro}
        </p>
      </header>

      <section className="grid gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {coverPage.labels.purpose}
          </h3>
          <p>{model.purpose}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {coverPage.labels.effectiveDate}
          </h3>
          <p>{model.effectiveDate}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {coverPage.labels.mndaTerm}
          </h3>
          <ul className="flex flex-col gap-1">
            {coverPage.mndaTermOptions.map((option) => (
              <li key={option.label}>
                <span aria-hidden="true">{option.checked ? "☑" : "☐"}</span>{" "}
                {option.label}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {coverPage.labels.confidentialityTerm}
          </h3>
          <ul className="flex flex-col gap-1">
            {coverPage.confidentialityOptions.map((option) => (
              <li key={option.label}>
                <span aria-hidden="true">{option.checked ? "☑" : "☐"}</span>{" "}
                {option.label}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Governing Law &amp; Jurisdiction
          </h3>
          <p>
            <span className="font-semibold">Governing Law:</span>{" "}
            {model.governingLaw}
          </p>
          <p>
            <span className="font-semibold">Jurisdiction:</span>{" "}
            {model.jurisdiction}
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {coverPage.labels.modifications}
          </h3>
          <p>{model.modifications}</p>
        </div>
      </section>

      <p className="text-xs text-slate-600">{coverPage.signatureStatement}</p>

      <section className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
        <PartyColumn partyNumber={1} party={model.parties[0]} />
        <PartyColumn partyNumber={2} party={model.parties[1]} />
      </section>

      <section className="flex flex-col gap-3 border-t border-slate-200 pt-4">
        <h3 className="text-base font-bold text-slate-900">
          Common Paper Mutual Non-Disclosure Agreement Standard Terms Version{" "}
          {standardTerms.version}
        </h3>
        <p className="text-xs text-slate-600">{standardTerms.intro}</p>
        {standardTerms.sections.map((section) => (
          <div key={section.number}>
            <h4 className="text-sm font-semibold text-slate-900">
              {section.number}. {section.heading}
            </h4>
            <p className="text-xs leading-relaxed text-slate-700">
              {section.body}
            </p>
          </div>
        ))}
      </section>

      <footer className="border-t border-slate-200 pt-3 text-[11px] text-slate-500">
        {model.footer}
      </footer>
    </article>
  );
}

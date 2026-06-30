import { SectionLabel } from "@/components/ui";
import { DocumentsBrowser } from "@/components/documents/DocumentsBrowser";
import { getDocuments } from "@/data/db";

export default async function DocumentsPage() {
  const documents = await getDocuments();

  return (
    <div className="mx-auto max-w-6xl px-10 py-12">
      <SectionLabel>Workspace</SectionLabel>
      <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
        Documents
      </h1>
      <p className="mt-3 text-cream-muted">
        Every draft, note and piece of evidence — filed to the right matter.
      </p>

      <div className="mt-9">
        <DocumentsBrowser documents={documents} />
      </div>
    </div>
  );
}

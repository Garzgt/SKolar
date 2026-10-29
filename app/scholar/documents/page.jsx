import DocumentsView from "./components/DocumentsView";
import { getDocumentsData } from "./services/documentService";

export const metadata = {
  title: "Documents — SKolar",
};

// Reads the logged-in user's application and documents, so this route can't
// be served from a static shell.
export const instant = false;

export default async function DocumentsPage() {
  const { application, documents, requiredTypes } = await getDocumentsData();

  return <DocumentsView application={application} documents={documents} requiredTypes={requiredTypes} />;
}

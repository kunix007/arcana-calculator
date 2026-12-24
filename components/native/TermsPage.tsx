import { LegalPageRoute } from "@/components/native/LegalPage";

export default function TermsPage(props: Parameters<typeof LegalPageRoute>[0]) {
  return <LegalPageRoute {...props} path="/terms/" />;
}

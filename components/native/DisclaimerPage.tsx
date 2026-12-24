import { LegalPageRoute } from "@/components/native/LegalPage";

export default function DisclaimerPage(props: Parameters<typeof LegalPageRoute>[0]) {
  return <LegalPageRoute {...props} path="/disclaimer/" />;
}

import Experience from "../experience";
import { getMessages } from "../i18n/dictionaries";
import { structuredData } from "../structured-data";
import { getLanguage, type Route } from "./route-language";

export default async function Home({ params }: Route) {
  const language = getLanguage(await params);
  const messages = getMessages(language);
  const json = JSON.stringify(structuredData(language, messages)).replace(/</g, "\\u003c");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      <Experience language={language} messages={messages} />
    </>
  );
}

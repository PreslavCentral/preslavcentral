import type { Language } from "./languages";
import type { Messages } from "./messages";
import en from "./en.json";
import bg from "./bg.json";
import de from "./de.json";
import ru from "./ru.json";
import ro from "./ro.json";
import uk from "./uk.json";
import pl from "./pl.json";
import tr from "./tr.json";

// Only the selected dictionary crosses the boundary to the client.
export const dictionaries = {
  en, bg, de, ru, ro, uk, pl, tr,
} satisfies Record<Language, Messages>;

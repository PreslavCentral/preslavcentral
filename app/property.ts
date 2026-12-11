import settings from "./property.json";

// Balcony 2 can only be reached through bedroom 2. Capacity is set separately
// because the sleeping arrangements need to be confirmed before opening.
export const property = {
  ...settings,
  bedrooms: settings.secondBedroomAvailable ? 2 : 1,
  balconies: settings.secondBedroomAvailable ? 2 : 1,
};

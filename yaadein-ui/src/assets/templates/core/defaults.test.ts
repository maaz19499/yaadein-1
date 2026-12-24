import { describe, expect, it } from "vitest";
import { DEFAULT_INVITE_DATA } from "./defaults";

describe("DEFAULT_INVITE_DATA", () => {
  it.each(Object.entries(DEFAULT_INVITE_DATA))(
    "%s defaults never carry a gallery PIN and start in English",
    (_category, data) => {
      expect(data.language).toBe("en");
      expect(data.yaadeinGallery.guestPin).toBeUndefined();
      expect(data.yaadeinGallery.showPin).toBe(false);
    }
  );

  it.each(Object.entries(DEFAULT_INVITE_DATA))(
    "%s defaults ship without a stock portrait photo",
    (_category, data) => {
      expect(data.honorees.photoUrl).toBeUndefined();
    }
  );
});
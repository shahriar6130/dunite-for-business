/**
 * @vitest-environment jsdom
 * @vitest-environment-options {"url": "https://www.linkedin.com/in/JaneDoe/?utm_source=test#section"}
 */
import { afterEach, describe, expect, it } from "vitest";
import {
  MAX_SCORE,
  normalizeProfileUrl,
  pollProfileScrape,
  scoreProfile,
  scrapeProfileFromDOM,
} from "../scrape";
import type { ProfileData, ScrapeResponse } from "../types";

const fullProfile: ProfileData = {
  name: "Jane Doe",
  designation: "Engineer",
  companyName: "Acme",
  profileLink: "https://www.linkedin.com/in/janedoe",
  location: "Dhaka, Bangladesh",
  educationInstitute: "University of Dhaka",
  degree: "BSc",
  educationTimeline: "2015 - 2019",
  profilePicture: "https://media.licdn.com/pic.jpg",
  connectionDegree: "1st",
};

describe("normalizeProfileUrl", () => {
  it("strips query, hash, trailing slashes and lowercases", () => {
    expect(
      normalizeProfileUrl("https://www.linkedin.com/in/JaneDoe/?utm=x#top"),
    ).toBe("https://www.linkedin.com/in/janedoe");
  });
});

describe("scoreProfile", () => {
  it("counts non-empty fields (profileLink excluded)", () => {
    expect(scoreProfile(fullProfile)).toBe(MAX_SCORE);
    expect(
      scoreProfile({ ...fullProfile, designation: "", companyName: "  " }),
    ).toBe(MAX_SCORE - 2);
  });
});

describe("scrapeProfileFromDOM (serialized, jsdom fixture)", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  // The function is injected into pages via Function.toString() —
  // re-evaluating it through new Function proves it has NO bindings to
  // module scope (imports, constants, helpers). If someone adds an outer
  // reference, this test throws ReferenceError.
  const rehydrated = new Function(
    "return " + scrapeProfileFromDOM.toString(),
  )() as typeof scrapeProfileFromDOM;

  it("extracts the primary-path fields and normalizes the profile link", () => {
    document.body.innerHTML = `
      <div>
        <h1>Jane Doe</h1>
        <span>1st</span>
        <p>Dhaka, Bangladesh</p>
      </div>
      <section>
        <div><h2>Experience</h2></div>
        <div>
          <p>Software Engineer</p>
          <p>Acme Corp · Full-time</p>
        </div>
      </section>
      <section>
        <div><h2>Education</h2></div>
        <div>
          <p>University of Dhaka</p>
          <p>BSc, Computer Science</p>
          <p>2015 - 2019</p>
        </div>
      </section>
    `;

    const result = rehydrated() as ScrapeResponse;
    if ("error" in result && result.error) throw new Error(result.error);
    const profile = result as ProfileData;

    expect(profile.name).toBe("Jane Doe");
    expect(profile.designation).toBe("Software Engineer");
    expect(profile.companyName).toBe("Acme Corp");
    expect(profile.location).toBe("Dhaka, Bangladesh");
    expect(profile.educationInstitute).toBe("University of Dhaka");
    expect(profile.degree).toBe("BSc, Computer Science");
    expect(profile.educationTimeline).toBe("2015 - 2019");
    expect(profile.connectionDegree).toBe("1st");
    // jsdom images have naturalWidth 0, so the photo path legitimately
    // finds nothing here.
    expect(profile.profilePicture).toBe("");
    // Pins the function's inlined normalization to the exported helper.
    expect(profile.profileLink).toBe(normalizeProfileUrl(window.location.href));
  });

  it("falls back to headline parsing and education keyword scan", () => {
    document.body.innerHTML = `
      <div>
        <h1>John Smith</h1>
      </div>
      <div class="text-body-medium">CTO at BetaCorp</div>
      <section>
        <ul><li>Studied at Chittagong University</li></ul>
      </section>
    `;

    const result = rehydrated() as ScrapeResponse;
    if ("error" in result && result.error) throw new Error(result.error);
    const profile = result as ProfileData;

    expect(profile.name).toBe("John Smith");
    expect(profile.designation).toBe("CTO");
    expect(profile.companyName).toBe("BetaCorp");
    expect(profile.educationInstitute).toBe("Studied at Chittagong University");
  });

  it("returns an error when no name is present", () => {
    document.body.innerHTML = "<div><p>Nothing here</p></div>";
    const result = rehydrated();
    expect("error" in result && result.error).toMatch(/No name found/);
  });
});

describe("pollProfileScrape", () => {
  function scripted(responses: (ScrapeResponse | Error)[]) {
    let i = 0;
    const calls = () => i;
    const runScrape = async (): Promise<ScrapeResponse> => {
      const next = responses[Math.min(i++, responses.length - 1)];
      if (next instanceof Error) throw next;
      return next;
    };
    return { runScrape, calls };
  }

  const partial: ProfileData = { ...fullProfile, degree: "", educationTimeline: "" };

  it("keeps the best result and reports progressive updates", async () => {
    const { runScrape } = scripted([partial, fullProfile]);
    const updates: number[] = [];

    const result = await pollProfileScrape({
      runScrape,
      delayMs: 0,
      onUpdate: (_p, score) => updates.push(score),
    });

    expect(result.profile).toEqual(fullProfile);
    expect(result.error).toBeNull();
    expect(updates).toEqual([MAX_SCORE - 2, MAX_SCORE]);
  });

  it("stops at a full score without burning attempts", async () => {
    const { runScrape, calls } = scripted([fullProfile]);
    const result = await pollProfileScrape({ runScrape, delayMs: 0 });
    expect(result.profile).toEqual(fullProfile);
    expect(calls()).toBe(1);
  });

  it("stops after two attempts with no improvement", async () => {
    const { runScrape, calls } = scripted([partial, partial, partial]);
    const result = await pollProfileScrape({ runScrape, delayMs: 0 });
    expect(result.profile).toEqual(partial);
    expect(calls()).toBe(3);
  });

  it("aborts immediately when the runner throws (fatal transport)", async () => {
    const { runScrape, calls } = scripted([
      new Error("Could not connect to page. Try refreshing the tab."),
    ]);
    const result = await pollProfileScrape({ runScrape, delayMs: 0 });
    expect(result.profile).toBeNull();
    expect(result.error).toBe("Could not connect to page. Try refreshing the tab.");
    expect(calls()).toBe(1);
  });

  it("surfaces the last scrape error when every attempt misses", async () => {
    const { runScrape, calls } = scripted([{ error: "No name found" }]);
    const result = await pollProfileScrape({ runScrape, delayMs: 0, maxAttempts: 4 });
    expect(result.profile).toBeNull();
    expect(result.error).toBe("No name found");
    expect(calls()).toBe(4);
  });

  it("honors shouldAbort between attempts", async () => {
    const { runScrape } = scripted([partial, fullProfile]);
    let aborted = false;
    const result = await pollProfileScrape({
      runScrape,
      delayMs: 0,
      shouldAbort: () => aborted,
      onUpdate: () => {
        aborted = true; // superseded after the first result lands
      },
    });
    expect(result.aborted).toBe(true);
    expect(result.profile).toEqual(partial);
  });
});

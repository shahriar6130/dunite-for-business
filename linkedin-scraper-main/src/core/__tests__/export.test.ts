import { describe, expect, it } from "vitest";
import { EXPORT_HEADERS, buildCsv, buildSheetRows, csvEscape } from "../export";
import type { Alumni } from "../types";

const lead: Alumni = {
  name: "Jane Doe",
  designation: "Engineer",
  companyName: 'Acme "Labs"',
  profileLink: "https://www.linkedin.com/in/janedoe",
  location: "Dhaka, Bangladesh",
  educationInstitute: "University of Dhaka",
  degree: "BSc",
  educationTimeline: "2015 - 2019",
  profilePicture: "https://media.licdn.com/pic.jpg",
  connectionDegree: "1st",
  addedAt: 1_700_000_000_000,
};

describe("csvEscape", () => {
  it("quotes empty strings", () => {
    expect(csvEscape("")).toBe('""');
  });

  it("doubles embedded quotes", () => {
    expect(csvEscape('Acme "Labs"')).toBe('"Acme ""Labs"""');
  });
});

describe("buildCsv", () => {
  it("emits the header row in the canonical column order", () => {
    const [header] = buildCsv([]).split("\n");
    expect(header).toBe(EXPORT_HEADERS.join(","));
  });

  it("emits one escaped row per lead", () => {
    const lines = buildCsv([lead]).split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('"Acme ""Labs"""');
    expect(lines[1].split(",").length).toBeGreaterThanOrEqual(EXPORT_HEADERS.length);
  });
});

describe("buildSheetRows", () => {
  it("keys every row by the canonical headers", () => {
    const [row] = buildSheetRows([lead]);
    expect(Object.keys(row)).toEqual([...EXPORT_HEADERS]);
    expect(row.Name).toBe("Jane Doe");
    expect(row["Profile Link"]).toBe(lead.profileLink);
  });
});

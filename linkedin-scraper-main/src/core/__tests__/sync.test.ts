import { describe, expect, it } from "vitest";
import {
  buildProfilePayload,
  isProfileSynced,
  loadSyncConfig,
  markAsSynced,
  syncProfile,
} from "../sync";
import type { KeyValueStore } from "../ports";
import type { ProfileData } from "../types";

const profile: ProfileData = {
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

function memoryStore(): KeyValueStore {
  const data = new Map<string, unknown>();
  return {
    get: async <T>(key: string) => (data.get(key) as T | undefined) ?? null,
    set: async (key, value) => {
      data.set(key, value);
    },
  };
}

describe("buildProfilePayload", () => {
  it("locks the wire contract key set", () => {
    const payload = buildProfilePayload(
      profile,
      { base64: "abc", contentType: "image/png" },
      "test",
    );
    // This mirrors ProfilePayload in backend/supabase/functions/
    // sync-linkedin-profile/index.ts — if this test changes, the edge
    // function and backend/INTEGRATION.md must change with it.
    expect(Object.keys(payload)).toEqual([
      "name",
      "designation",
      "companyName",
      "profileLink",
      "location",
      "educationInstitute",
      "degree",
      "educationTimeline",
      "profilePicture",
      "profilePictureBase64",
      "profilePictureType",
      "connectionDegree",
      "syncedBy",
    ]);
    expect(payload.profilePictureBase64).toBe("abc");
    expect(payload.profilePictureType).toBe("image/png");
    expect(payload.syncedBy).toBe("test");
  });

  it("nulls the image fields when no image was fetched", () => {
    const payload = buildProfilePayload(profile, null, "test");
    expect(payload.profilePictureBase64).toBeNull();
    expect(payload.profilePictureType).toBeNull();
  });
});

describe("syncProfile", () => {
  const baseConfig = {
    supabaseUrl: "https://example.supabase.co",
    anonKey: "anon-key",
    scraperSecret: "s3cret",
  };

  it("POSTs the payload with all four headers to the function URL", async () => {
    let captured: { url: string; init: RequestInit } | null = null;
    const fetchFn = (async (url: unknown, init?: RequestInit) => {
      captured = { url: String(url), init: init! };
      return { ok: true, json: async () => ({ id: "42", name: "Jane Doe" }) };
    }) as unknown as typeof fetch;

    const result = await syncProfile(profile, {
      ...baseConfig,
      fetchFn,
      fetchImage: async () => ({ base64: "abc", contentType: "image/jpeg" }),
    });

    expect(result).toEqual({ success: true, id: "42", name: "Jane Doe" });
    expect(captured!.url).toBe(
      "https://example.supabase.co/functions/v1/sync-linkedin-profile",
    );
    expect(captured!.init.method).toBe("POST");
    expect(captured!.init.headers).toEqual({
      "Content-Type": "application/json",
      Authorization: "Bearer anon-key",
      apikey: "anon-key",
      "x-scraper-secret": "s3cret",
    });
    const body = JSON.parse(captured!.init.body as string);
    expect(body.profileLink).toBe(profile.profileLink);
    expect(body.profilePictureBase64).toBe("abc");
    expect(body.syncedBy).toBe("chrome-extension");
  });

  it("syncs without an image when no fetchImage is supplied", async () => {
    let body: Record<string, unknown> | null = null;
    const fetchFn = (async (_url: unknown, init?: RequestInit) => {
      body = JSON.parse(init!.body as string);
      return { ok: true, json: async () => ({ id: "1", name: "Jane Doe" }) };
    }) as unknown as typeof fetch;

    await syncProfile(profile, { ...baseConfig, fetchFn });
    expect(body!.profilePictureBase64).toBeNull();
    expect(body!.profilePictureType).toBeNull();
  });

  it("surfaces the server's error body", async () => {
    const fetchFn = (async () => ({
      ok: false,
      status: 401,
      json: async () => ({ error: "Unauthorized" }),
    })) as unknown as typeof fetch;

    const result = await syncProfile(profile, { ...baseConfig, fetchFn });
    expect(result).toEqual({ success: false, error: "Unauthorized" });
  });

  it("falls back to a status message when the error body is unreadable", async () => {
    const fetchFn = (async () => ({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error("not json");
      },
    })) as unknown as typeof fetch;

    const result = await syncProfile(profile, { ...baseConfig, fetchFn });
    expect(result).toEqual({ success: false, error: "Server error (500)" });
  });

  it("reports network failures as an error result", async () => {
    const fetchFn = (async () => {
      throw new Error("connection refused");
    }) as unknown as typeof fetch;

    const result = await syncProfile(profile, { ...baseConfig, fetchFn });
    expect(result).toEqual({ success: false, error: "connection refused" });
  });
});

describe("stored sync config", () => {
  it("returns null until a secret is saved, then defaults the URL", async () => {
    const store = memoryStore();
    const defaults = { supabaseUrl: "https://default.supabase.co" };

    expect(await loadSyncConfig(store, defaults)).toBeNull();

    await store.set("dunite_sync_config", { supabaseUrl: "", scraperSecret: "x" });
    expect(await loadSyncConfig(store, defaults)).toEqual({
      supabaseUrl: "https://default.supabase.co",
      scraperSecret: "x",
    });
  });
});

describe("synced link tracking", () => {
  it("marks and reports synced profiles", async () => {
    const store = memoryStore();
    const url = "https://www.linkedin.com/in/janedoe";

    expect(await isProfileSynced(store, url)).toBe(false);
    await markAsSynced(store, url);
    expect(await isProfileSynced(store, url)).toBe(true);
  });
});
